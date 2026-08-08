package handlers

import (
	"net/http"
	"smartbin/store"

	"github.com/gin-gonic/gin"
	"smartbin/models"
)

type Handler struct {
	Store *store.InMemoryStore
}

// GetAllBins godoc
// GET /api/bins
func (h *Handler) GetAllBins(c *gin.Context) {
	bins := h.Store.GetAllBins()
	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    bins,
	})
}

// GetBinByID godoc
// GET /api/bins/:id
func (h *Handler) GetBinByID(c *gin.Context) {
	id := c.Param("id")
	bin, ok := h.Store.GetBinByID(id)
	if !ok {
		c.JSON(http.StatusNotFound, gin.H{"success": false, "message": "Bin not found"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"success": true, "data": bin})
}

// PostTelemetry godoc
// POST /api/telemetry — Endpoint for ESP32 to push sensor data
func (h *Handler) PostTelemetry(c *gin.Context) {
	var payload models.TelemetryPayload
	if err := c.ShouldBindJSON(&payload); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "message": err.Error()})
		return
	}

	bin, ok := h.Store.UpdateTelemetry(payload)
	if !ok {
		c.JSON(http.StatusNotFound, gin.H{"success": false, "message": "Bin ID not registered"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "Telemetry updated",
		"data":    bin,
	})
}

// GetStats godoc
// GET /api/stats
func (h *Handler) GetStats(c *gin.Context) {
	stats := h.Store.GetStats()
	c.JSON(http.StatusOK, gin.H{"success": true, "data": stats})
}
