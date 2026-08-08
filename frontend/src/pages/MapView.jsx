import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import { getBins } from '../services/api'
import {
  MapPin, BatteryMedium, Activity, CheckCircle,
  AlertCircle, AlertTriangle, ChevronUp, ChevronDown,
  Trash2, RefreshCw, Clock
} from 'lucide-react'

const createCustomIcon = (status) => {
  const colorClass = status === 'full' ? 'red' : status === 'medium' ? 'yellow' : 'green'
  const iconSvg = status === 'full'
    ? `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`
    : status === 'safe'
    ? `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`

  return L.divIcon({
    className: 'custom-leaflet-icon',
    html: `
      <div class="map-marker ${colorClass}" style="position:relative;transform:none;top:0;left:0;width:44px;height:44px;box-shadow:0 6px 20px rgba(0,0,0,0.28);border-width:4px;border-radius:50%;">
        ${iconSvg}
        <div class="marker-ping"></div>
      </div>
    `,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -26]
  })
}

const BinRow = ({ bin }) => {
  const statusColor = bin.status === 'full'
    ? 'var(--status-red)'
    : bin.status === 'medium'
    ? 'var(--status-yellow)'
    : 'var(--status-green)'

  const label = bin.status === 'full' ? 'Penuh' : bin.status === 'medium' ? 'Hampir Penuh' : 'Kosong'

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '12px',
      padding: '10px 12px', borderRadius: '12px',
      background: 'rgba(255,255,255,0.6)',
      border: '1px solid rgba(0,0,0,0.05)',
      marginBottom: '8px', transition: 'background 0.2s'
    }}>
      {/* Status dot */}
      <div style={{
        width: '10px', height: '10px', borderRadius: '50%',
        background: statusColor, flexShrink: 0,
        boxShadow: `0 0 6px ${statusColor}`
      }} />

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {bin.location}
        </div>
        {/* Mini progress bar */}
        <div style={{ width: '100%', height: '4px', background: '#e2e8f0', borderRadius: '2px', marginTop: '4px', overflow: 'hidden' }}>
          <div style={{ width: `${bin.level}%`, height: '100%', background: statusColor, borderRadius: '2px', transition: 'width 0.8s ease' }} />
        </div>
      </div>

      <div style={{ textAlign: 'right', flexShrink: 0 }}>
        <div style={{ fontSize: '14px', fontWeight: 800, color: statusColor }}>{bin.level}%</div>
        <div style={{ fontSize: '10px', color: 'var(--text-secondary)', fontWeight: 600 }}>{label}</div>
      </div>
    </div>
  )
}

const MapView = () => {
  const [bins, setBins] = useState([])
  const [loading, setLoading] = useState(true)
  const [isSummaryOpen, setIsSummaryOpen] = useState(true)
  const [lastUpdated, setLastUpdated] = useState(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const binsRes = await getBins()
        if (binsRes.data.success) {
          const sorted = binsRes.data.data.sort((a, b) => b.level - a.level)
          setBins(sorted)
          setLastUpdated(new Date())
        }
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
    const interval = setInterval(fetchData, 10000)
    return () => clearInterval(interval)
  }, [])

  if (loading) return <div className="loading-screen"><div className="loader" /></div>

  const total = bins.length
  const full = bins.filter(b => b.status === 'full').length
  const medium = bins.filter(b => b.status === 'medium').length
  const safe = bins.filter(b => b.status === 'safe').length
  const avgCapacity = total > 0 ? Math.round(bins.reduce((a, b) => a + b.level, 0) / total) : 0
  const avgBattery = total > 0 ? Math.round(bins.reduce((a, b) => a + b.battery, 0) / total) : 0

  const urgencyColor = avgCapacity >= 80 ? 'var(--status-red)' : avgCapacity >= 50 ? 'var(--status-yellow)' : 'var(--status-green)'

  return (
    <div className="map-view-wrapper fadeIn" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>

      {/* Header */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{
            fontSize: '32px', fontWeight: 800, letterSpacing: '-1px', marginBottom: '6px',
            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
          }}>Peta Interaktif Kota Palu</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '15px', fontWeight: 500 }}>
            Pemantauan spasial distribusi tempat sampah pintar secara real-time
          </p>
        </div>

        {/* Status Chips */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <div style={{
            padding: '10px 18px', display: 'flex', alignItems: 'center', gap: '8px',
            background: 'rgba(239,68,68,0.1)', color: 'var(--status-red)', fontWeight: 700,
            borderRadius: '30px', border: '1px solid rgba(239,68,68,0.2)', fontSize: '14px'
          }}>
            <AlertCircle size={18} /> {full} Penuh
          </div>
          <div style={{
            padding: '10px 18px', display: 'flex', alignItems: 'center', gap: '8px',
            background: 'rgba(245,158,11,0.1)', color: 'var(--status-yellow)', fontWeight: 700,
            borderRadius: '30px', border: '1px solid rgba(245,158,11,0.2)', fontSize: '14px'
          }}>
            <AlertTriangle size={18} /> {medium} Hampir Penuh
          </div>
          <div style={{
            padding: '10px 18px', display: 'flex', alignItems: 'center', gap: '8px',
            background: 'rgba(16,185,129,0.1)', color: 'var(--status-green)', fontWeight: 700,
            borderRadius: '30px', border: '1px solid rgba(16,185,129,0.2)', fontSize: '14px'
          }}>
            <CheckCircle size={18} /> {safe} Kosong / Aman
          </div>
        </div>
      </header>

      {/* Map Container */}
      <div className="glass-panel slideUp" style={{
        flexGrow: 1, position: 'relative', overflow: 'hidden',
        borderRadius: 'var(--radius-large)',
        border: '6px solid rgba(255,255,255,0.75)',
        boxShadow: '0 16px 48px rgba(0,0,0,0.10)'
      }}>

        {/* Floating Summary Panel */}
        <div style={{
          position: 'absolute', top: '20px', right: '20px', zIndex: 1000,
          width: '320px',
          background: 'rgba(255,255,255,0.97)',
          borderRadius: '20px',
          boxShadow: '0 12px 40px rgba(0,0,0,0.14)',
          border: '1px solid rgba(255,255,255,0.6)',
          overflow: 'hidden',
          backdropFilter: 'blur(16px)'
        }}>
          {/* Panel Header — clickable toggle */}
          <div
            onClick={() => setIsSummaryOpen(o => !o)}
            style={{
              padding: '16px 20px',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              cursor: 'pointer',
              borderBottom: isSummaryOpen ? '1px solid rgba(0,0,0,0.06)' : 'none',
              background: 'linear-gradient(135deg, rgba(16,185,129,0.08), rgba(245,158,11,0.06))',
              transition: 'background 0.2s',
              userSelect: 'none'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '32px', height: '32px', borderRadius: '10px',
                background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <Activity size={16} color="white" />
              </div>
              <span style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>Ringkasan Area</span>
            </div>
            <div style={{
              width: '28px', height: '28px', borderRadius: '50%',
              background: 'rgba(0,0,0,0.05)', display: 'flex',
              alignItems: 'center', justifyContent: 'center', transition: 'transform 0.3s',
              transform: isSummaryOpen ? 'rotate(0deg)' : 'rotate(180deg)'
            }}>
              <ChevronUp size={16} color="var(--text-secondary)" />
            </div>
          </div>

          {/* Expandable Body */}
          <div style={{
            maxHeight: isSummaryOpen ? '600px' : '0',
            overflow: 'hidden',
            transition: 'max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          }}>
            <div style={{ padding: '20px' }}>

              {/* Stats Row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '20px' }}>
                <div style={{ padding: '14px', background: 'linear-gradient(135deg, rgba(16,185,129,0.1), rgba(16,185,129,0.05))', borderRadius: '14px', border: '1px solid rgba(16,185,129,0.15)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                    <Trash2 size={14} color="var(--accent-primary)" />
                    <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Total Unit</span>
                  </div>
                  <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--accent-primary)', lineHeight: 1 }}>{total}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>titik pantau aktif</div>
                </div>
                <div style={{ padding: '14px', background: 'linear-gradient(135deg, rgba(245,158,11,0.1), rgba(245,158,11,0.05))', borderRadius: '14px', border: '1px solid rgba(245,158,11,0.15)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                    <BatteryMedium size={14} color="var(--accent-secondary)" />
                    <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Rata-rata Baterai</span>
                  </div>
                  <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--accent-secondary)', lineHeight: 1 }}>{avgBattery}%</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>daya perangkat</div>
                </div>
              </div>

              {/* Avg Capacity Bar */}
              <div style={{ marginBottom: '20px', padding: '16px', background: '#f8fafc', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Beban Penampungan Kota</span>
                  <strong style={{ fontSize: '18px', fontWeight: 800, color: urgencyColor }}>{avgCapacity}%</strong>
                </div>
                <div style={{ width: '100%', height: '10px', background: '#e2e8f0', borderRadius: '5px', overflow: 'hidden' }}>
                  <div style={{
                    width: `${avgCapacity}%`,
                    background: `linear-gradient(90deg, var(--accent-primary), ${urgencyColor})`,
                    height: '100%', borderRadius: '5px', transition: 'width 1s ease',
                    position: 'relative', overflow: 'hidden'
                  }}>
                    <div style={{
                      position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                      background: 'linear-gradient(90deg,rgba(255,255,255,0) 0%,rgba(255,255,255,0.4) 50%,rgba(255,255,255,0) 100%)',
                      animation: 'shimmer 2s infinite'
                    }} />
                  </div>
                </div>
                <p style={{ marginTop: '8px', fontSize: '11px', color: '#94a3b8', lineHeight: 1.5 }}>
                  Rata-rata persentase volume sampah dari {total} titik pantau di seluruh wilayah Kota Palu.
                </p>
              </div>

              {/* Per-bin list */}
              <div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px' }}>
                  Status Per Lokasi
                </div>
                <div style={{ maxHeight: '200px', overflowY: 'auto', paddingRight: '4px' }}>
                  {bins.map(bin => <BinRow key={bin.id} bin={bin} />)}
                </div>
              </div>

              {/* Last updated */}
              {lastUpdated && (
                <div style={{
                  marginTop: '16px', display: 'flex', alignItems: 'center', gap: '6px',
                  fontSize: '11px', color: '#94a3b8', borderTop: '1px solid #f1f5f9', paddingTop: '12px'
                }}>
                  <Clock size={12} />
                  Diperbarui: {lastUpdated.toLocaleTimeString('id-ID')}
                  <RefreshCw size={12} style={{ marginLeft: 'auto' }} />
                  <span>Otomatis / 10 dtk</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Map */}
        <MapContainer center={[-0.8917, 119.8707]} zoom={13.5} style={{ width: '100%', height: '100%', zIndex: 1 }}>
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          {bins.map(bin => (
            <Marker key={bin.id} position={[bin.latitude, bin.longitude]} icon={createCustomIcon(bin.status)}>
              <Popup closeButton={false} className="custom-popup">
                <div style={{ padding: '4px', fontFamily: 'Inter, sans-serif', minWidth: '250px' }}>
                  {/* Popup Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <strong style={{ fontSize: '16px', color: '#1e293b', lineHeight: 1.3 }}>{bin.location}</strong>
                    <span className={`bin-status-badge ${bin.status}`} style={{ fontSize: '10px', padding: '4px 10px', flexShrink: 0, marginLeft: '8px' }}>
                      {bin.status === 'full' ? 'Penuh' : bin.status === 'medium' ? 'Hampir Penuh' : 'Aman'}
                    </span>
                  </div>

                  {/* Address */}
                  <div style={{
                    display: 'flex', alignItems: 'flex-start', gap: '8px',
                    marginBottom: '14px', color: '#64748b', fontSize: '12px', lineHeight: '1.5',
                    background: '#f8fafc', padding: '10px', borderRadius: '10px'
                  }}>
                    <MapPin size={14} style={{ flexShrink: 0, marginTop: '1px', color: 'var(--accent-primary)' }} />
                    <span>{bin.address || 'Tidak ada detail lokasi.'}</span>
                  </div>

                  {/* Volume */}
                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                      <span style={{ fontWeight: 600, color: '#1e293b' }}>Volume Sampah</span>
                      <strong style={{
                        color: bin.status === 'full' ? 'var(--status-red)' : bin.status === 'medium' ? 'var(--status-yellow)' : 'var(--status-green)'
                      }}>{bin.level}%</strong>
                    </div>
                    <div style={{ width: '100%', height: '6px', background: '#e2e8f0', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{
                        width: `${bin.level}%`, height: '100%', borderRadius: '3px',
                        background: bin.status === 'full' ? 'var(--status-red)' : bin.status === 'medium' ? 'var(--status-yellow)' : 'var(--status-green)'
                      }} />
                    </div>
                  </div>

                  {/* Footer */}
                  <div style={{
                    borderTop: '1px solid #e2e8f0', paddingTop: '10px',
                    display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#64748b'
                  }}>
                    <span>ID: <strong style={{ color: '#1e293b' }}>{bin.id}</strong></span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <BatteryMedium size={14} /> Baterai: {bin.battery}%
                    </span>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  )
}

export default MapView
