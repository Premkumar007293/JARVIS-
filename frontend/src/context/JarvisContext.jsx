import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import api from '../api/axiosConfig';
import { useNavigate } from 'react-router-dom';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';

const JarvisContext = createContext();

export const JarvisProvider = ({ children }) => {
  const [statusText, setStatusText] = useState('Standby');
  const [commandStatus, setCommandStatus] = useState('');
  const [commandLog, setCommandLog] = useState([]);
  const navigate = useNavigate();
  const commandTimeoutRef = useRef(null);
  const isProcessingRef = useRef(false);

  const { transcript, listening, resetTranscript, browserSupportsSpeechRecognition } =
    useSpeechRecognition();

  // ──────────────────────────────────────────
  // SPEAK
  // ──────────────────────────────────────────
  const speak = useCallback((text) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.05;
    utterance.pitch = 0.9;
    utterance.volume = 1;
    window.speechSynthesis.speak(utterance);
  }, []);

  const addLog = useCallback((line, type = 'info') => {
    setCommandLog(prev => [{ line, type, ts: new Date().toLocaleTimeString() }, ...prev].slice(0, 20));
  }, []);

  // ──────────────────────────────────────────
  // PROCESS COMMAND
  // ──────────────────────────────────────────
  const processCommand = useCallback(async (command) => {
    if (isProcessingRef.current) return;
    isProcessingRef.current = true;

    const cmd = command.toLowerCase().trim();
    setStatusText(`Processing: "${command}"`);
    setCommandStatus('processing');
    addLog(`> ${command}`, 'input');

    // ── CLIENT-SIDE NAVIGATION COMMANDS ──
    const navMap = [
      { keywords: ['go to dashboard', 'open dashboard', 'show dashboard'], path: '/dashboard', msg: 'Navigating to dashboard, sir.' },
      { keywords: ['go to profile', 'open profile', 'show profile'], path: '/profile', msg: 'Opening your profile, sir.' },
      { keywords: ['go to settings', 'open settings', 'show settings'], path: '/settings', msg: 'Opening system settings, sir.' },
    ];

    for (const nav of navMap) {
      if (nav.keywords.some(k => cmd.includes(k))) {
        navigate(nav.path);
        speak(nav.msg);
        setStatusText(nav.msg);
        setCommandStatus('success');
        addLog(`[NAV] ${nav.msg}`, 'success');
        setTimeout(() => { setStatusText('Standby'); setCommandStatus(''); isProcessingRef.current = false; }, 3000);
        return;
      }
    }

    if (cmd.includes('log out') || cmd.includes('logout') || cmd.includes('sign out')) {
      speak('Logging you out. Goodbye, sir.');
      addLog('[AUTH] Logout initiated', 'warning');
      window.dispatchEvent(new Event('jarvis_logout'));
      isProcessingRef.current = false;
      return;
    }

    // ── BACKEND COMMANDS ──
    try {
      const response = await api.post('/command', { action: command });
      const msg = response.data.message || 'Command executed.';
      setStatusText(msg);
      setCommandStatus('success');
      speak(msg);
      addLog(`[OK] ${msg}`, 'success');
      setTimeout(() => { setStatusText('Standby'); setCommandStatus(''); isProcessingRef.current = false; }, 4000);
    } catch (error) {
      const errMsg = error.response?.data?.message || 'Command failed. Please try again.';
      setStatusText(errMsg);
      setCommandStatus('error');
      speak(`Sorry sir, ${errMsg}`);
      addLog(`[ERR] ${errMsg}`, 'error');
      setTimeout(() => { setStatusText('Standby'); setCommandStatus(''); isProcessingRef.current = false; }, 4000);
    }
  }, [navigate, speak, addLog]);

  // ──────────────────────────────────────────
  // START LISTENING ON MOUNT
  // ──────────────────────────────────────────
  useEffect(() => {
    if (browserSupportsSpeechRecognition) {
      SpeechRecognition.startListening({ continuous: true, language: 'en-US' });
      setStatusText('Listening...');
    } else {
      setStatusText('Speech not supported in this browser');
    }
  }, [browserSupportsSpeechRecognition]);

  // ──────────────────────────────────────────
  // TRANSCRIPT HANDLING — WAKE WORD DETECTION
  // ──────────────────────────────────────────
  useEffect(() => {
    if (!transcript || isProcessingRef.current) return;

    const lower = transcript.toLowerCase();

    // Wake words including common mis-recognitions of "JARVIS"
    const wakeWords = ['jarvis', 'jarv', 'jarvis', 'travis', 'service', 'garvis', 'carvis'];
    const found = wakeWords.find(w => lower.includes(w));

    if (found) {
      const idx = lower.lastIndexOf(found) + found.length;
      const command = lower.substring(idx).trim();

      if (commandTimeoutRef.current) clearTimeout(commandTimeoutRef.current);

      if (command.length > 2) {
        setStatusText(`Heard: "${command}"`);
        commandTimeoutRef.current = setTimeout(() => {
          resetTranscript();
          processCommand(command);
        }, 800); // Short debounce — feel responsive
      } else {
        setStatusText('Yes, sir?');
      }
    }
  }, [transcript, resetTranscript, processCommand]);

  // ──────────────────────────────────────────
  // AUTO-RESTART RECOGNITION IF DROPPED
  // ──────────────────────────────────────────
  useEffect(() => {
    const interval = setInterval(() => {
      if (!listening && statusText !== 'Voice Paused' && !isProcessingRef.current) {
        try {
          SpeechRecognition.startListening({ continuous: true, language: 'en-US' });
        } catch (e) {
          console.error('Restart failed:', e);
        }
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [listening, statusText]);

  // ──────────────────────────────────────────
  // MANUAL TOGGLE
  // ──────────────────────────────────────────
  const toggleListening = useCallback(() => {
    if (listening) {
      SpeechRecognition.stopListening();
      setStatusText('Voice Paused');
    } else {
      resetTranscript();
      SpeechRecognition.startListening({ continuous: true, language: 'en-US' });
      setStatusText('Listening...');
    }
  }, [listening, resetTranscript]);

  return (
    <JarvisContext.Provider value={{ listening, statusText, commandStatus, commandLog, processCommand, toggleListening }}>
      {children}
    </JarvisContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useJarvis = () => useContext(JarvisContext);
