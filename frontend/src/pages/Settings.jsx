import { useState, useEffect } from 'react';
import './Settings.css';
import { Settings as SettingsIcon, Bell, Shield, User, Moon, Volume2, Save, Sun } from 'lucide-react';

const Settings = () => {
  const [settings, setSettings] = useState({
    notifications: true,
    darkMode: localStorage.getItem('jarvis_theme') !== 'light',
    voiceFeedback: true,
    privacyMode: false,
    sensitivity: 50,
  });

  useEffect(() => {
    const theme = settings.darkMode ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('jarvis_theme', theme);
  }, [settings.darkMode]);

  const handleToggle = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = () => {
    // Simulate saving
    const btn = document.querySelector('.save-settings-btn');
    btn.innerHTML = 'Saved!';
    btn.classList.add('saved');
    setTimeout(() => {
      btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-save"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg> Save Changes';
      btn.classList.remove('saved');
    }, 2000);
  };

  return (
    <div className="settings-container">
      <header className="settings-header">
        <div className="header-title">
          <SettingsIcon className="header-icon" />
          <h1>System Settings</h1>
        </div>
        <p>Configure your Jarvis experience and system preferences.</p>
      </header>

      <div className="settings-grid">
        <section className="settings-section">
          <div className="section-header">
            <User size={20} />
            <h2>General</h2>
          </div>
          <div className="setting-item">
            <div className="setting-info">
              <span className="setting-label">Dark Mode</span>
              <span className="setting-desc">Adjust the interface for low-light environments.</span>
            </div>
            <label className="switch">
              <input 
                type="checkbox" 
                checked={settings.darkMode} 
                onChange={() => handleToggle('darkMode')} 
              />
              <span className="slider round"></span>
            </label>
          </div>
          <div className="setting-item">
            <div className="setting-info">
              <span className="setting-label">Voice Feedback</span>
              <span className="setting-desc">Jarvis will respond to your commands vocally.</span>
            </div>
            <label className="switch">
              <input 
                type="checkbox" 
                checked={settings.voiceFeedback} 
                onChange={() => handleToggle('voiceFeedback')} 
              />
              <span className="slider round"></span>
            </label>
          </div>
        </section>

        <section className="settings-section">
          <div className="section-header">
            <Bell size={20} />
            <h2>Notifications</h2>
          </div>
          <div className="setting-item">
            <div className="setting-info">
              <span className="setting-label">System Alerts</span>
              <span className="setting-desc">Receive notifications about system status.</span>
            </div>
            <label className="switch">
              <input 
                type="checkbox" 
                checked={settings.notifications} 
                onChange={() => handleToggle('notifications')} 
              />
              <span className="slider round"></span>
            </label>
          </div>
        </section>

        <section className="settings-section">
          <div className="section-header">
            <Shield size={20} />
            <h2>Privacy & Security</h2>
          </div>
          <div className="setting-item">
            <div className="setting-info">
              <span className="setting-label">Privacy Mode</span>
              <span className="setting-desc">Minimize data logging and command history.</span>
            </div>
            <label className="switch">
              <input 
                type="checkbox" 
                checked={settings.privacyMode} 
                onChange={() => handleToggle('privacyMode')} 
              />
              <span className="slider round"></span>
            </label>
          </div>
        </section>

        <section className="settings-section">
          <div className="section-header">
            <Volume2 size={20} />
            <h2>Voice Sensitivity</h2>
          </div>
          <div className="setting-item range-item">
            <div className="setting-info">
              <span className="setting-label">Microphone Sensitivity</span>
              <span className="setting-desc">Adjust how easily Jarvis detects your voice.</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={settings.sensitivity} 
              onChange={(e) => setSettings({...settings, sensitivity: e.target.value})}
              className="range-slider"
            />
            <span className="range-value">{settings.sensitivity}%</span>
          </div>
        </section>
      </div>

      <footer className="settings-footer">
        <button className="save-settings-btn" onClick={handleSave}>
          <Save size={20} />
          Save Changes
        </button>
      </footer>
    </div>
  );
};

export default Settings;
