import { NavLink } from 'react-router-dom';
import { LayoutDashboard, User, LogOut, Settings, Mic } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useJarvis } from '../context/JarvisContext';
import './Sidebar.css';

const Sidebar = () => {
  const { logout } = useAuth();
  const { listening } = useJarvis();

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className={`status-indicator ${listening ? 'listening' : ''}`}>
          <Mic size={20} />
          <span>{listening ? 'ACTIVE' : 'STANDBY'}</span>
        </div>
        <h2>JARVIS</h2>
      </div>
      
      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/profile" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <User size={20} />
          <span>Profile</span>
        </NavLink>
        <NavLink to="/settings" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <Settings size={20} />
          <span>Settings</span>
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <button onClick={logout} className="logout-btn">
          <LogOut size={20} />
          <span>Disconnect</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
