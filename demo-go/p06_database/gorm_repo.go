package main

import (
	"errors"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

// The same two tables as the SQL files, described to GORM as structs.
type caseRow struct {
	ID        int64 `gorm:"primaryKey"`
	Title     string
	Status    string
	Detective string
	Events    []eventRow `gorm:"foreignKey:CaseID"`
}

func (caseRow) TableName() string { return "cases" }

type eventRow struct {
	ID     int64 `gorm:"primaryKey"`
	CaseID int64
	Note   string
}

func (eventRow) TableName() string { return "case_events" }

// GormRepo is a second implementation of CaseRepository. The service cannot tell the difference.
type GormRepo struct {
	db *gorm.DB
}

// openGorm prints every SQL statement GORM sends, so the N+1 below is visible.
func openGorm(url string) (*gorm.DB, error) {
	return gorm.Open(postgres.Open(url), &gorm.Config{Logger: logger.Default.LogMode(logger.Info)})
}

func (r *GormRepo) Add(c Case) (Case, error) {
	row := caseRow{Title: c.Title, Status: c.Status, Detective: c.Detective}
	if err := r.db.Create(&row).Error; err != nil {
		return Case{}, err
	}
	c.ID = formatID(row.ID)
	return c, nil
}

func (r *GormRepo) Get(id string) (Case, error) {
	n, err := parseID(id)
	if err != nil {
		return Case{}, err
	}
	var row caseRow
	err = r.db.First(&row, n).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return Case{}, ErrNotFound
	}
	if err != nil {
		return Case{}, err
	}
	return Case{ID: id, Title: row.Title, Status: row.Status, Detective: row.Detective}, nil
}

// Save uses a map: Updates with a struct would skip zero values such as an empty Detective.
func (r *GormRepo) Save(c Case) error {
	n, err := parseID(c.ID)
	if err != nil {
		return err
	}
	res := r.db.Model(&caseRow{}).Where("id = ?", n).
		Updates(map[string]any{"title": c.Title, "status": c.Status, "detective": c.Detective})
	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return ErrNotFound
	}
	return nil
}

// gormCases is GET /gorm/cases-with-notes: Preload loads the notes of all cases in one extra query.
func gormCases(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		limit, _ := strconv.Atoi(c.DefaultQuery("limit", "3"))
		var rows []caseRow
		q := db.Order("id").Limit(limit)
		if c.Query("mode") != "n1" {
			q = q.Preload("Events")
		}
		if err := q.Find(&rows).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"title": "internal error", "status": http.StatusInternalServerError})
			return
		}
		if c.Query("mode") == "n1" {
			for i := range rows {
				db.Where("case_id = ?", rows[i].ID).Find(&rows[i].Events)
			}
		}
		c.JSON(http.StatusOK, gin.H{"cases": len(rows)})
	}
}
