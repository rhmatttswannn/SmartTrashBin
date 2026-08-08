package store

import (
	"smartbin/models"
	"sync"
	"time"
)

// InMemoryStore holds all bin data in memory (no DB needed for simulation)
type InMemoryStore struct {
	mu   sync.RWMutex
	bins map[string]*models.Bin
}

// NewStore initializes the store with mock data
func NewStore() *InMemoryStore {
	s := &InMemoryStore{
		bins: make(map[string]*models.Bin),
	}
	s.seed()
	return s
}

func getStatus(level int) string {
	if level >= 80 {
		return "full"
	} else if level >= 50 {
		return "medium"
	}
	return "safe"
}

// seed populates the store with realistic mock data
func (s *InMemoryStore) seed() {
	mockBins := []models.Bin{
		{ID: "BIN-001", Name: "Smart Bin A1", Location: "Palu Grand Mall", Address: "Jl. Diponegoro, Lere, Kec. Palu Bar., Kota Palu, Sulawesi Tengah", Latitude: -0.8795, Longitude: 119.8450, Level: 95, Battery: 42},
		{ID: "BIN-002", Name: "Smart Bin B2", Location: "Taman GOR Palu", Address: "Jl. Moh. Hatta, Lolu Utara, Kec. Palu Sel., Kota Palu, Sulawesi Tengah", Latitude: -0.8953, Longitude: 119.8732, Level: 100, Battery: 15},
		{ID: "BIN-003", Name: "Smart Bin C3", Location: "Pantai Talise", Address: "Jl. Rajawali, Talise, Kec. Mantikulore, Kota Palu, Sulawesi Tengah", Latitude: -0.8804, Longitude: 119.8741, Level: 75, Battery: 80},
		{ID: "BIN-004", Name: "Smart Bin D4", Location: "Pasar Masomba", Address: "Jl. Tanjung Pangimpuan, Tura, Kec. Palu Sel., Kota Palu, Sulawesi Tengah", Latitude: -0.9069, Longitude: 119.8726, Level: 85, Battery: 65},
		{ID: "BIN-005", Name: "Smart Bin E5", Location: "Tugu Perdamaian Nosarara", Address: "Jl. Jabal Nur, Tondo, Kec. Mantikulore, Kota Palu, Sulawesi Tengah", Latitude: -0.8845, Longitude: 119.9144, Level: 30, Battery: 90},
		{ID: "BIN-006", Name: "Smart Bin F6", Location: "Palu City Square", Address: "Jl. Jend. Sudirman, Besusu Tengah, Kec. Palu Tim., Kota Palu, Sulawesi Tengah", Latitude: -0.8932, Longitude: 119.8665, Level: 15, Battery: 95},
		{ID: "BIN-007", Name: "Smart Bin G7", Location: "Universitas Tadulako", Address: "Jl. Soekarno Hatta KM. 9, Tondo, Kec. Mantikulore, Kota Palu, Sulawesi Tengah", Latitude: -0.8351, Longitude: 119.8887, Level: 60, Battery: 55},
		{ID: "BIN-008", Name: "Smart Bin H8", Location: "Bandara Mutiara SIS Al-Jufrie", Address: "Jl. Abd. Rahman Saleh, Birobuli Utara, Kec. Palu Sel., Kota Palu, Sulawesi Tengah", Latitude: -0.9189, Longitude: 119.9097, Level: 90, Battery: 20},
	}

	for i := range mockBins {
		b := &mockBins[i]
		b.Status = getStatus(b.Level)
		b.UpdatedAt = time.Now()
		s.bins[b.ID] = b
	}
}

// GetAllBins returns all bins
func (s *InMemoryStore) GetAllBins() []*models.Bin {
	s.mu.RLock()
	defer s.mu.RUnlock()

	result := make([]*models.Bin, 0, len(s.bins))
	for _, b := range s.bins {
		result = append(result, b)
	}
	return result
}

// GetBinByID returns a single bin
func (s *InMemoryStore) GetBinByID(id string) (*models.Bin, bool) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	b, ok := s.bins[id]
	return b, ok
}

// UpdateTelemetry updates a bin's sensor data
func (s *InMemoryStore) UpdateTelemetry(payload models.TelemetryPayload) (*models.Bin, bool) {
	s.mu.Lock()
	defer s.mu.Unlock()

	bin, ok := s.bins[payload.BinID]
	if !ok {
		return nil, false
	}

	bin.Level = payload.Level
	bin.Battery = payload.Battery
	bin.Status = getStatus(payload.Level)
	bin.UpdatedAt = time.Now()
	if payload.Latitude != 0 {
		bin.Latitude = payload.Latitude
	}
	if payload.Longitude != 0 {
		bin.Longitude = payload.Longitude
	}

	return bin, true
}

// GetStats returns a summary of bin statuses
func (s *InMemoryStore) GetStats() models.Stats {
	s.mu.RLock()
	defer s.mu.RUnlock()

	stats := models.Stats{TotalBins: len(s.bins)}
	for _, b := range s.bins {
		switch b.Status {
		case "full":
			stats.FullCount++
		case "medium":
			stats.MediumCount++
		default:
			stats.SafeCount++
		}
	}
	return stats
}
