package models

import "time"

// Bin represents a Smart Trash Bin unit
type Bin struct {
	ID        string    `json:"id"`
	Name      string    `json:"name"`
	Location  string    `json:"location"`
	Address   string    `json:"address"`
	Latitude  float64   `json:"latitude"`
	Longitude float64   `json:"longitude"`
	Level     int       `json:"level"`     // 0-100 capacity percentage
	Battery   int       `json:"battery"`   // 0-100 battery percentage
	Status    string    `json:"status"`    // "safe", "medium", "full"
	UpdatedAt time.Time `json:"updated_at"`
}

// TelemetryPayload is the data sent from ESP32
type TelemetryPayload struct {
	BinID     string  `json:"bin_id" binding:"required"`
	Level     int     `json:"level" binding:"required,min=0,max=100"`
	Battery   int     `json:"battery" binding:"required,min=0,max=100"`
	Latitude  float64 `json:"latitude"`
	Longitude float64 `json:"longitude"`
}

// Stats represents dashboard summary statistics
type Stats struct {
	TotalBins  int `json:"total_bins"`
	SafeCount  int `json:"safe_count"`
	MediumCount int `json:"medium_count"`
	FullCount  int `json:"full_count"`
}
