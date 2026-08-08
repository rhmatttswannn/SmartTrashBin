package main

import (
	"log"
	"smartbin/handlers"
	"smartbin/store"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main() {
	// Initialize in-memory store with mock data
	s := store.NewStore()

	// Create handler
	h := &handlers.Handler{Store: s}

	// Create Gin router
	r := gin.Default()

	// CORS — allow React frontend on port 5173 to access this API
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:5173", "http://localhost:3000"},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		AllowCredentials: true,
	}))

	// Health check
	r.GET("/ping", func(c *gin.Context) {
		c.JSON(200, gin.H{"message": "SmartBin API is running 🚀"})
	})

	// API Routes
	api := r.Group("/api")
	{
		api.GET("/stats", h.GetStats)
		api.GET("/bins", h.GetAllBins)
		api.GET("/bins/:id", h.GetBinByID)
		api.POST("/telemetry", h.PostTelemetry)
	}

	log.Println("🚀 SmartBin API Server running at http://localhost:8080")
	if err := r.Run(":8080"); err != nil {
		log.Fatal("Failed to start server:", err)
	}
}
