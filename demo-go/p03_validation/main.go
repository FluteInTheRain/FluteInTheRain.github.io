package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"net/http"
	"reflect"
	"strings"
	"sync/atomic"

	"github.com/gin-gonic/gin"
	"github.com/gin-gonic/gin/binding"
	"github.com/go-playground/validator/v10"
)

// CreateCase is the contract for POST /cases: the tags say what may come in.
type CreateCase struct {
	Title    string   `json:"title" binding:"required,min=3,max=120"`
	Priority int      `json:"priority" binding:"required,oneof=1 2 3 4 5"`
	Reward   *float64 `json:"reward" binding:"omitempty,gte=0,lte=100000"`
}

// ListQuery is the contract for GET /cases?status=...&limit=...
type ListQuery struct {
	Status string `form:"status" binding:"omitempty,oneof=open closed"`
	Limit  int    `form:"limit" binding:"omitempty,min=1,max=100"`
}

// CaseURI is the contract for the :id in GET /cases/:id
type CaseURI struct {
	ID int `uri:"id" binding:"required,min=1"`
}

// Problem is the one error shape every failure uses (RFC 9457 problem details).
type Problem struct {
	Type     string         `json:"type"`
	Title    string         `json:"title"`
	Status   int            `json:"status"`
	Detail   string         `json:"detail"`
	Instance string         `json:"instance"`
	Errors   []FieldProblem `json:"errors,omitempty"`
}

// FieldProblem names the field and the rule that failed, never the value.
type FieldProblem struct {
	Field   string `json:"field"`
	Rule    string `json:"rule"`
	Message string `json:"message"`
}

func problem(c *gin.Context, status int, title, detail string, errs []FieldProblem) {
	c.Header("Content-Type", "application/problem+json")
	c.AbortWithStatusJSON(status, Problem{
		Type:     "https://api.example.com/problems/" + strings.ReplaceAll(strings.ToLower(title), " ", "-"),
		Title:    title,
		Status:   status,
		Detail:   detail,
		Instance: c.FullPath(),
		Errors:   errs,
	})
}

// message turns a failed rule into a sentence built from the rule, not from the input.
func message(fe validator.FieldError) string {
	switch fe.Tag() {
	case "required":
		return "is required"
	case "min":
		return "must be at least " + fe.Param()
	case "max":
		return "must be at most " + fe.Param()
	case "gte":
		return "must be " + fe.Param() + " or more"
	case "lte":
		return "must be " + fe.Param() + " or less"
	case "oneof":
		return "must be one of: " + fe.Param()
	}
	return "is not valid"
}

// bind runs one binder, then sorts every failure into one Problem.
// It returns false after writing the response, so the handler just returns.
func bind[T any](c *gin.Context, binder func(any) error) (T, bool) {
	var in T
	err := binder(&in)
	if err == nil {
		return in, true
	}

	var verrs validator.ValidationErrors
	var typeErr *json.UnmarshalTypeError
	var tooBig *http.MaxBytesError
	switch {
	case errors.As(err, &verrs):
		out := make([]FieldProblem, 0, len(verrs))
		for _, fe := range verrs {
			out = append(out, FieldProblem{Field: fe.Field(), Rule: fe.Tag(), Message: fe.Field() + " " + message(fe)})
		}
		problem(c, http.StatusUnprocessableEntity, "Validation failed", "The request is well-formed but breaks the rules of this endpoint.", out)
	case errors.As(err, &typeErr):
		out := []FieldProblem{{Field: typeErr.Field, Rule: "type", Message: typeErr.Field + " has the wrong type"}}
		problem(c, http.StatusBadRequest, "Malformed request", "A field could not be read as the type this endpoint expects.", out)
	case errors.As(err, &tooBig):
		problem(c, http.StatusRequestEntityTooLarge, "Body too large", "The request body is larger than this endpoint accepts.", nil)
	default:
		problem(c, http.StatusBadRequest, "Malformed request", "The request could not be read as the expected format.", nil)
	}
	var zero T
	return zero, false
}

var nextID atomic.Int64

func createCase(c *gin.Context) {
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, 1<<10)
	in, ok := bind[CreateCase](c, c.ShouldBindJSON)
	if !ok {
		return
	}
	c.JSON(http.StatusCreated, gin.H{"id": nextID.Add(1), "title": in.Title, "priority": in.Priority})
}

func listCases(c *gin.Context) {
	q, ok := bind[ListQuery](c, c.ShouldBindQuery)
	if !ok {
		return
	}
	c.JSON(http.StatusOK, gin.H{"status": q.Status, "limit": q.Limit, "items": []string{}})
}

func getCase(c *gin.Context) {
	u, ok := bind[CaseURI](c, c.ShouldBindUri)
	if !ok {
		return
	}
	c.JSON(http.StatusOK, gin.H{"id": u.ID, "status": "open"})
}

// rawCreate is the untyped door: anything that parses as JSON gets in and is echoed back.
func rawCreate(c *gin.Context) {
	var in map[string]any
	if err := c.ShouldBindJSON(&in); err != nil {
		c.String(http.StatusBadRequest, err.Error())
		return
	}
	c.JSON(http.StatusOK, in)
}

// naiveList shows what Gin's own error text looks like when it is passed straight to the client.
func naiveList(c *gin.Context) {
	var q ListQuery
	if err := c.ShouldBindQuery(&q); err != nil {
		c.String(http.StatusBadRequest, err.Error())
		return
	}
	c.JSON(http.StatusOK, q)
}

// jsonName makes errors say "title", the name the client used, not "Title".
func jsonName(f reflect.StructField) string {
	for _, key := range []string{"json", "form", "uri"} {
		if name, _, _ := strings.Cut(f.Tag.Get(key), ","); name != "" && name != "-" {
			return name
		}
	}
	return f.Name
}

func main() {
	if v, ok := binding.Validator.Engine().(*validator.Validate); ok {
		v.RegisterTagNameFunc(jsonName)
	}

	gin.SetMode(gin.ReleaseMode)
	r := gin.New()
	r.Use(gin.Recovery())
	r.POST("/cases", createCase)
	r.POST("/cases/raw", rawCreate)
	r.GET("/cases", listCases)
	r.GET("/cases/:id", getCase)
	r.GET("/naive/cases", naiveList)

	fmt.Println("p03_validation listening on :4343")
	log.Fatal(http.ListenAndServe(":4343", r))
}
