package main

import (
	"fmt"
	"log"
	"net/http"
	"sort"
	"strconv"
	"sync"

	"github.com/gin-gonic/gin"
)

// Case is the resource: one thing with an address, /v1/cases/{id}.
type Case struct {
	ID       int    `json:"id"`
	Title    string `json:"title"`
	Priority string `json:"priority"`
}

// store is an in-memory table. Handlers run on separate goroutines, so it has a lock.
type store struct {
	mu     sync.Mutex
	cases  map[int]Case
	nextID int
	keys   map[string]Case // Idempotency-Key -> the case that key already created
}

var db = newStore()

func newStore() *store {
	s := &store{cases: map[int]Case{}, nextID: 1, keys: map[string]Case{}}
	for _, t := range []string{"Missing garden gnome", "Noisy fridge", "Late parcel", "Odd smell", "Lost umbrella", "Broken lamp",
		"Stuck window", "Flickering sign", "Wrong invoice", "Leaking tap", "Humming letterbox", "Ghost in the greenhouse"} {
		s.create(Case{Title: t, Priority: "normal"}, "")
	}
	return s
}

// create adds a case. With a key it adds at most once: a retry gets the saved case back.
func (s *store) create(in Case, key string) (Case, bool) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if saved, ok := s.keys[key]; ok && key != "" {
		return saved, true
	}
	in.ID = s.nextID
	s.nextID++
	s.cases[in.ID] = in
	if key != "" {
		s.keys[key] = in
	}
	return in, false
}

// newestFirst returns every case, highest id first.
func (s *store) newestFirst() []Case {
	s.mu.Lock()
	defer s.mu.Unlock()
	all := make([]Case, 0, len(s.cases))
	for _, c := range s.cases {
		all = append(all, c)
	}
	sort.Slice(all, func(i, j int) bool { return all[i].ID > all[j].ID })
	return all
}

func (s *store) get(id int) (Case, bool) {
	s.mu.Lock()
	defer s.mu.Unlock()
	c, ok := s.cases[id]
	return c, ok
}

func (s *store) replace(id int, in Case) (Case, bool) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if _, ok := s.cases[id]; !ok {
		return Case{}, false
	}
	in.ID = id
	s.cases[id] = in
	return in, true
}

func (s *store) remove(id int) bool {
	s.mu.Lock()
	defer s.mu.Unlock()
	_, ok := s.cases[id]
	delete(s.cases, id)
	return ok
}

func fail(c *gin.Context, status int, msg string) {
	c.JSON(status, gin.H{"error": msg})
}

// intQuery reads an integer query parameter; ok is false when it is present but not a number.
func intQuery(c *gin.Context, name string, def int) (int, bool) {
	raw := c.Query(name)
	if raw == "" {
		return def, true
	}
	n, err := strconv.Atoi(raw)
	return n, err == nil
}

// listCases returns one page, newest first. ?offset=N skips N rows; ?after=ID continues after that id.
func listCases(c *gin.Context) {
	limit, ok1 := intQuery(c, "limit", 5)
	offset, ok2 := intQuery(c, "offset", 0)
	after, ok3 := intQuery(c, "after", 0)
	if !ok1 || !ok2 || !ok3 || limit < 1 || limit > 20 || offset < 0 {
		fail(c, http.StatusBadRequest, "limit must be 1..20 and offset, after must be numbers")
		return
	}
	rows := db.newestFirst()
	if after > 0 {
		start := sort.Search(len(rows), func(i int) bool { return rows[i].ID < after })
		rows = rows[start:]
	} else if offset < len(rows) {
		rows = rows[offset:]
	} else {
		rows = nil
	}
	var next any // stays null on the last page
	if len(rows) > limit {
		rows = rows[:limit]
		next = rows[limit-1].ID
	}
	c.JSON(http.StatusOK, gin.H{"items": rows, "next_after": next})
}

func createCase(c *gin.Context) {
	var in Case
	if err := c.ShouldBindJSON(&in); err != nil || in.Title == "" {
		fail(c, http.StatusBadRequest, "send a JSON body with a title")
		return
	}
	saved, replayed := db.create(in, c.GetHeader("Idempotency-Key"))
	if replayed {
		c.Header("Idempotent-Replayed", "true")
	}
	c.Header("Location", fmt.Sprintf("/v1/cases/%d", saved.ID))
	c.JSON(http.StatusCreated, saved)
}

func getCase(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		fail(c, http.StatusBadRequest, "id must be a number")
		return
	}
	found, ok := db.get(id)
	if !ok {
		fail(c, http.StatusNotFound, "case not found")
		return
	}
	c.JSON(http.StatusOK, found)
}

// replaceCase is PUT: the body is the whole new state, so sending it twice leaves the same state.
func replaceCase(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	var in Case
	if err != nil || c.ShouldBindJSON(&in) != nil || in.Title == "" {
		fail(c, http.StatusBadRequest, "send a numeric id and a JSON body with a title")
		return
	}
	updated, ok := db.replace(id, in)
	if !ok {
		fail(c, http.StatusNotFound, "case not found")
		return
	}
	c.JSON(http.StatusOK, updated)
}

func deleteCase(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		fail(c, http.StatusBadRequest, "id must be a number")
		return
	}
	if !db.remove(id) {
		fail(c, http.StatusNotFound, "case not found")
		return
	}
	c.Status(http.StatusNoContent)
}

// getCaseV2 renames priority to urgency. Old clients would break, so it lives under /v2.
func getCaseV2(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		fail(c, http.StatusBadRequest, "id must be a number")
		return
	}
	found, ok := db.get(id)
	if !ok {
		fail(c, http.StatusNotFound, "case not found")
		return
	}
	c.JSON(http.StatusOK, gin.H{"id": found.ID, "title": found.Title, "urgency": found.Priority})
}

func main() {
	gin.SetMode(gin.ReleaseMode)
	r := gin.New()
	r.HandleMethodNotAllowed = true
	r.Use(gin.Recovery())

	v1 := r.Group("/v1")
	v1.GET("/cases", listCases)
	v1.POST("/cases", createCase)
	v1.GET("/cases/:id", getCase)
	v1.PUT("/cases/:id", replaceCase)
	v1.DELETE("/cases/:id", deleteCase)

	v2 := r.Group("/v2")
	v2.GET("/cases/:id", getCaseV2)

	srv := &http.Server{Addr: ":4324", Handler: r}
	log.Fatal(srv.ListenAndServe())
}
