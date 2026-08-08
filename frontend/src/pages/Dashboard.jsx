import { useState, useEffect } from 'react'
import { getBins, getStats } from '../services/api'
import { 
  Search, Bell, Trash2, CheckCircle, 
  AlertTriangle, AlertCircle, MapPin, Route,
  BatteryMedium
} from 'lucide-react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'

const createCustomIcon = (status) => {
  const colorClass = status === 'full' ? 'red' : status === 'medium' ? 'yellow' : 'green'
  const iconSvg = status === 'full' 
    ? `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`
    : status === 'safe'
    ? `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>`

  return L.divIcon({
    className: 'custom-leaflet-icon',
    html: `
      <div class="map-marker ${colorClass}" style="position: relative; transform: none; top: 0; left: 0;">
        ${iconSvg}
        <div class="marker-ping"></div>
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -18]
  })
}

const Dashboard = () => {
  const [stats, setStats] = useState({ total_bins: 0, safe_count: 0, medium_count: 0, full_count: 0 })
  const [bins, setBins] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    try {
      const [statsRes, binsRes] = await Promise.all([
        getStats(),
        getBins()
      ])
      if (statsRes.data.success) setStats(statsRes.data.data)
      if (binsRes.data.success) {
        const sortedBins = binsRes.data.data.sort((a, b) => b.level - a.level)
        setBins(sortedBins)
      }
    } catch (error) {
      console.error("Error fetching data:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 10000)
    return () => clearInterval(interval)
  }, [])

  if (loading) return <div className="loading-screen"><div className="loader"></div></div>

  return (
    <div className="dashboard-wrapper fadeIn">
      <header className="header">
        <div className="header-title">
          <h1>Ringkasan Dasbor</h1>
          <p>Pemantauan Tempat Sampah Pintar Secara Real-time</p>
        </div>
        <div className="header-actions">
          <div className="search-bar">
            <Search size={18} />
            <input type="text" placeholder="Cari tempat sampah, lokasi..." />
          </div>
          <button className="icon-btn notification-btn">
            <Bell size={20} />
            <span className="badge">3</span>
          </button>
        </div>
      </header>

      <div className="stats-grid slideUp">
        <div className="stat-card glass-panel stat-blue">
          <div className="stat-icon-wrapper">
            <div className="stat-icon bg-blue">
              <Trash2 size={24} />
            </div>
            <div className="stat-glow bg-blue"></div>
          </div>
          <div className="stat-info">
            <h3>Total Tempat Sampah</h3>
            <p className="stat-value">{stats.total_bins}</p>
          </div>
        </div>
        <div className="stat-card glass-panel stat-green">
          <div className="stat-icon-wrapper">
            <div className="stat-icon bg-green">
              <CheckCircle size={24} />
            </div>
            <div className="stat-glow bg-green"></div>
          </div>
          <div className="stat-info">
            <h3>Kosong / Aman</h3>
            <p className="stat-value">{stats.safe_count}</p>
          </div>
        </div>
        <div className="stat-card glass-panel stat-yellow">
          <div className="stat-icon-wrapper">
            <div className="stat-icon bg-yellow">
              <AlertTriangle size={24} />
            </div>
            <div className="stat-glow bg-yellow"></div>
          </div>
          <div className="stat-info">
            <h3>Hampir Penuh</h3>
            <p className="stat-value">{stats.medium_count}</p>
          </div>
        </div>
        <div className="stat-card glass-panel stat-red alert">
          <div className="stat-icon-wrapper">
            <div className="stat-icon bg-red">
              <AlertCircle size={24} />
            </div>
            <div className="stat-glow bg-red"></div>
          </div>
          <div className="stat-info">
            <h3>Penuh (Perlu Tindakan)</h3>
            <p className="stat-value">{stats.full_count}</p>
          </div>
        </div>
      </div>

      <div className="content-grid slideUp" style={{ animationDelay: '0.1s' }}>
        <div className="map-section glass-panel">
          <div className="panel-header">
            <h2>Lokasi Terkini</h2>
            <button className="btn-primary">
              <Route size={18} /> Optimalkan Rute
            </button>
          </div>
          <div className="map-container" id="mapContainer" style={{ padding: 0, background: 'transparent' }}>
            <MapContainer center={[-0.8917, 119.8707]} zoom={13} style={{ width: '100%', height: '100%', borderRadius: 'var(--radius-medium)', zIndex: 1 }}>
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              {bins.map(bin => (
                <Marker key={bin.id} position={[bin.latitude, bin.longitude]} icon={createCustomIcon(bin.status)}>
                  <Popup>
                    <div style={{ textAlign: 'center', fontFamily: 'Inter, sans-serif' }}>
                      <strong style={{ fontSize: '14px' }}>{bin.location}</strong><br/>
                      <span style={{ color: '#64748b', fontSize: '12px' }}>{bin.address || bin.id}</span><br/>
                      <span style={{ fontWeight: 600 }}>Kapasitas: {bin.level}%</span>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </div>

        <div className="list-section glass-panel">
          <div className="panel-header">
            <h2>Prioritas Pengambilan</h2>
            <a href="#" className="view-all">Lihat Semua</a>
          </div>
          <div className="bin-list">
            {bins.map(bin => (
              <div key={bin.id} className="bin-item">
                <div className="bin-item-header">
                  <div>
                    <div className="bin-name">{bin.id}</div>
                    <div className="bin-location">
                      <MapPin size={12} /> {bin.location}
                    </div>
                  </div>
                  <div className={`bin-status-badge ${bin.status}`}>
                    {bin.status === 'full' ? 'Penuh' : bin.status === 'medium' ? 'Menengah' : 'Aman'}
                  </div>
                </div>
                <div className="progress-container">
                  <div className="progress-info">
                    <span>Kapasitas</span>
                    <span>{bin.level}%</span>
                  </div>
                  <div className="progress-bar-bg">
                    <div 
                      className={`progress-bar ${bin.status === 'full' ? 'red' : bin.status === 'medium' ? 'yellow' : 'green'}`} 
                      style={{ width: `${bin.level}%` }}
                    ></div>
                  </div>
                </div>
                <div className="bin-footer">
                  <span className="battery-status">
                    <BatteryMedium size={12} /> Baterai: {bin.battery}%
                  </span>
                  <span className="update-time">Diperbarui: {new Date(bin.updated_at).toLocaleTimeString('id-ID')}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
