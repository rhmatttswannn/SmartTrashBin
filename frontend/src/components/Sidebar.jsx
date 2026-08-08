import { NavLink } from 'react-router-dom'
import { PieChart, Map, Truck, TrendingUp, Settings } from 'lucide-react'
import paluLogo from '../assets/Lambang_Kota_Palu.png'

const Sidebar = () => {
  return (
    <aside className="sidebar">
      <div className="logo">
        <img src={paluLogo} alt="Logo Palu" style={{ height: '44px', objectFit: 'contain' }} />
        <span className="logo-text">SmartBin Palu</span>
      </div>
      <nav className="nav-menu">
        <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <PieChart size={20} className="nav-icon" /> <span>Beranda</span>
        </NavLink>
        <NavLink to="/map" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Map size={20} className="nav-icon" /> <span>Peta Lokasi</span>
        </NavLink>
        <NavLink to="/fleet" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Truck size={20} className="nav-icon" /> <span>Manajemen Armada</span>
        </NavLink>
        <NavLink to="/analytics" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <TrendingUp size={20} className="nav-icon" /> <span>Analitik</span>
        </NavLink>
        <NavLink to="/settings" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Settings size={20} className="nav-icon" /> <span>Pengaturan</span>
        </NavLink>
      </nav>
      <div className="sidebar-footer">
        <div className="admin-profile">
          <img src="https://i.pravatar.cc/150?img=11" alt="Admin" className="avatar" />
          <div className="admin-info">
            <span className="admin-name">Admin Utama</span>
            <span className="admin-role">Operator Sistem</span>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
