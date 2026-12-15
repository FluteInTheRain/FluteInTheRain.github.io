package main

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

var fatCases = map[string]Case{"c-1": {ID: "c-1", Title: "The missing gnome", Status: "open"}}

// fatClose is the "before" picture: the lookup, the rule and the storage all inside one handler.
func fatClose(c *gin.Context) {
	found, ok := fatCases[c.Param("id")]
	if !ok {
		c.JSON(http.StatusNotFound, gin.H{"title": "case not found", "status": http.StatusNotFound})
		return
	}
	if found.Detective == "" {
		c.JSON(http.StatusConflict, gin.H{"title": "a case needs a detective before it can close", "status": http.StatusConflict})
		return
	}
	found.Status = "closed"
	fatCases[found.ID] = found
	c.JSON(http.StatusOK, found)
}
