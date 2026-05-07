import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useJarvis } from '../context/JarvisContext';
import Bubble from './Bubble'; // Reusing existing visual styles

const JarvisFloatingOrb = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { listening, statusText, commandStatus, toggleListening } = useJarvis();

  // Listen for custom logout event triggered from JarvisContext
  useEffect(() => {
    const handleLogout = () => {
      logout();
      navigate('/login');
    };
    window.addEventListener('jarvis_logout', handleLogout);
    return () => window.removeEventListener('jarvis_logout', handleLogout);
  }, [logout, navigate]);

  return (
    <div 
      style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 9999, cursor: 'pointer' }}
      onClick={toggleListening}
    >
      <Bubble 
        isListening={listening} 
        statusText={statusText} 
        commandStatus={commandStatus}
      />
    </div>
  );
};

export default JarvisFloatingOrb;
