import { NavLink } from 'react-router-dom';
import { LayoutDashboard, User, LogOut, Settings, Mic, Power } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useJarvis } from '../context/JarvisContext';
import './Navbar.css';

const Navbar = () => {
  const { logout, user } = useAuth();
  const { listening, toggleListening } = useJarvis();

  return (
    <header className="navbar">
      <div className="navbar-left">
        <div className="brand">
          <div className="brand-orb"></div>
          <h2>JARVIS</h2>
        </div>
        
        <nav className="navbar-nav">
          <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </NavLink>
          <NavLink to="/profile" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <User size={18} />
            <span>Profile</span>
          </NavLink>
          <NavLink to="/settings" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <Settings size={18} />
            <span>Settings</span>
          </NavLink>
        </nav>
      </div>

      <div className="navbar-right">
        <div 
          className={`nav-status ${listening ? 'active' : ''}`} 
          onClick={toggleListening}
          style={{ cursor: 'pointer' }}
          title={listening ? "Click to pause voice" : "Click to start voice"}
        >
          <Mic size={16} />
          <span>{listening ? 'LISTENING' : 'STANDBY'}</span>
        </div>
        
        <div className="user-profile">
          <span className="user-name">{user?.username}</span>
          <button onClick={logout} className="logout-icon-btn" title="Logout">
            <Power size={20} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
