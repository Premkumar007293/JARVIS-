import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useJarvis } from '../context/JarvisContext';
import {
  Cpu, Database, Terminal as TerminalIcon, Shield, Wifi,
  Search, Globe, Lock, Volume2, Power, X, Mic, MicOff,
  Clock, Activity, Zap, Monitor
} from 'lucide-react';
import './Dashboard.css';

// ── ARC REACTOR CORE ──────────────────────────────────────────────
const ArcReactor = ({ listening, commandStatus }) => (
  <div className={`arc-reactor ${listening ? 'arc-active' : ''} ${commandStatus}`}>
    <div className="arc-outer-ring" />
    <div className="arc-mid-ring" />
    <div className="arc-inner-ring" />
    <div className="arc-core">
      <div className="arc-core-glow" />
      {listening ? <Mic size={22} color="#00D2FF" /> : <MicOff size={22} color="rgba(0,210,255,0.4)" />}
    </div>
  </div>
);

// ── METRIC BAR ────────────────────────────────────────────────────
const MetricBar = ({ label, value, max = 100, color, suffix = '%' }) => (
  <div className="metric-item">
    <div className="metric-label">
      <span className="metric-name">{label}</span>
      <span className="metric-value" style={{ color }}>{value}{suffix}</span>
    </div>
    <div className="metric-track">
      <motion.div
        className="metric-fill"
        animate={{ width: `${Math.min((value / max) * 100, 100)}%` }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        style={{ background: `linear-gradient(90deg, ${color}88, ${color})`, boxShadow: `0 0 8px ${color}` }}
      />
    </div>
  </div>
);

// ── SHORTCUT CARD ─────────────────────────────────────────────────
const ShortcutCard = ({ icon, label, command, color = '#FFD700' }) => {
  const { processCommand } = useJarvis();
  const [fired, setFired] = useState(false);

  const handleClick = () => {
    if (fired) return;
    setFired(true);
    processCommand(command);
    setTimeout(() => setFired(false), 2000);
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05, y: -2 }}
      whileTap={{ scale: 0.97 }}
      onClick={handleClick}
      className={`shortcut-item ${fired ? 'fired' : ''}`}
      style={{ '--accent': color }}
    >
      <span className="shortcut-icon" style={{ color }}>{icon}</span>
      <span className="shortcut-label">{label}</span>
      {fired && <span className="shortcut-flash">✓</span>}
    </motion.button>
  );
};

// ── MAIN DASHBOARD ────────────────────────────────────────────────
const Dashboard = () => {
  const { user } = useAuth();
  const { statusText, commandStatus, commandLog, processCommand, listening, toggleListening } = useJarvis();
  const [metrics] = useState({ cpu: 12, ram: 47, net: 340, temp: 58 });
  const [inputVal, setInputVal] = useState('');
  const inputRef = useRef(null);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    processCommand(inputVal.trim());
    setInputVal('');
  };

  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <div className="dashboard-root">
      {/* Background grid */}
      <div className="hud-grid-bg" />

      <div className="dashboard-layout">

        {/* ── LEFT COLUMN ── */}
        <div className="dash-col dash-col--left">

          {/* ARC REACTOR VOICE CARD */}
          <div className="hud-card arc-card">
            <div className="card-title-row">
              <Activity size={14} />
              <span>VOICE INTERFACE</span>
            </div>

            <div className="arc-section">
              <ArcReactor listening={listening} commandStatus={commandStatus} />
              <div className="arc-status-text">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={statusText}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                    className={`status-display ${commandStatus}`}
                  >
                    {statusText}
                  </motion.p>
                </AnimatePresence>
                <p className="wake-hint">Say <span className="highlight">"JARVIS"</span> to activate</p>
              </div>
            </div>

            {/* Visualizer */}
            <div className="visualizer">
              {[...Array(28)].map((_, i) => (
                <motion.div
                  key={i}
                  className="vis-bar"
                  animate={{
                    scaleY: listening
                      ? [0.2, Math.random() * 0.8 + 0.4, 0.2]
                      : [0.1, 0.15, 0.1],
                  }}
                  transition={{ repeat: Infinity, duration: listening ? 0.4 + (i % 5) * 0.08 : 1.5, delay: i * 0.03 }}
                />
              ))}
            </div>

            {/* Manual Input */}
            <form onSubmit={handleManualSubmit} className="manual-form">
              <input
                ref={inputRef}
                className="manual-input"
                value={inputVal}
                onChange={e => setInputVal(e.target.value)}
                placeholder="Type a command and press Enter…"
                autoComplete="off"
              />
              <button type="submit" className="manual-send-btn">
                <Zap size={16} />
              </button>
            </form>

            <button
              className={`mic-toggle-btn ${listening ? 'active' : ''}`}
              onClick={toggleListening}
            >
              {listening ? <><Mic size={14} /> LISTENING</> : <><MicOff size={14} /> STANDBY</>}
            </button>
          </div>

          {/* TIME CARD */}
          <div className="hud-card time-card">
            <div className="card-title-row"><Clock size={14} /><span>SYSTEM TIME</span></div>
            <div className="time-display">
              <span className="time-big">{timeStr}</span>
              <span className="time-date">{dateStr}</span>
            </div>
          </div>
        </div>

        {/* ── MIDDLE COLUMN ── */}
        <div className="dash-col dash-col--mid">

          {/* SYSTEM METRICS */}
          <div className="hud-card metrics-card">
            <div className="card-title-row"><Cpu size={14} /><span>SYSTEM HEALTH</span></div>
            <MetricBar label="CPU" value={metrics.cpu} color="#00D2FF" />
            <MetricBar label="RAM" value={metrics.ram} color="#FFD700" />
            <MetricBar label="TEMP" value={metrics.temp} max={120} suffix="°C" color="#FF6B35" />
            <MetricBar label="NET" value={metrics.net} max={1000} suffix=" Mb" color="#00FF88" />
          </div>

          {/* QUICK SHORTCUTS */}
          <div className="hud-card shortcuts-card">
            <div className="card-title-row"><Zap size={14} /><span>QUICK PROTOCOLS</span></div>
            <div className="shortcuts-grid">
              <ShortcutCard icon={<TerminalIcon size={18} />} label="Notepad"       command="open notepad"          color="#00D2FF" />
              <ShortcutCard icon={<Cpu size={18} />}          label="Calculator"    command="open calculator"       color="#FFD700" />
              <ShortcutCard icon={<Globe size={18} />}        label="Browser"       command="open chrome"           color="#00FF88" />
              <ShortcutCard icon={<Monitor size={18} />}      label="File Explorer" command="open file explorer"    color="#FF6B35" />
              <ShortcutCard icon={<Search size={18} />}       label="Google AI"     command="search AI news"        color="#A78BFA" />
              <ShortcutCard icon={<Lock size={18} />}         label="Lock Screen"   command="lock screen"           color="#F43F5E" />
              <ShortcutCard icon={<Volume2 size={18} />}      label="Volume Up"     command="volume up"             color="#00FF88" />
              <ShortcutCard icon={<Shield size={18} />}       label="Screenshot"    command="screenshot"            color="#FFD700" />
            </div>
          </div>
        </div>

        {/* ── RIGHT COLUMN ── */}
        <div className="dash-col dash-col--right">

          {/* COMMAND LOG */}
          <div className="hud-card log-card">
            <div className="card-title-row"><Activity size={14} /><span>COMMAND LOG</span></div>
            <div className="log-scroll">
              <p className="log-line log-system">[BOOT] Jarvis OS v3.0 initialized</p>
              <p className="log-line log-system">[AUTH] Operator: <span className="log-gold">{user?.username}</span></p>
              <p className="log-line log-network">[NET] Secure uplink established</p>
              <p className="log-line log-system">[VOICE] Monitoring for wake word…</p>
              {commandLog.map((entry, i) => (
                <motion.p
                  key={i}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`log-line log-${entry.type}`}
                >
                  <span className="log-ts">{entry.ts}</span> {entry.line}
                </motion.p>
              ))}
              <p className="log-line log-cursor">█</p>
            </div>
          </div>

          {/* OPERATOR INFO */}
          <div className="hud-card operator-card">
            <div className="card-title-row"><Wifi size={14} /><span>OPERATOR STATUS</span></div>
            <div className="operator-detail">
              <div className="op-row">
                <span className="op-label">AGENT</span>
                <span className="op-value gold">{user?.username || 'UNKNOWN'}</span>
              </div>
              <div className="op-row">
                <span className="op-label">STATUS</span>
                <span className={`op-value ${listening ? 'green' : 'dim'}`}>
                  {listening ? '● ACTIVE' : '○ STANDBY'}
                </span>
              </div>
              <div className="op-row">
                <span className="op-label">CLEARANCE</span>
                <span className="op-value gold">LEVEL 7</span>
              </div>
              <div className="op-row">
                <span className="op-label">BUILD</span>
                <span className="op-value dim">MARK III</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
