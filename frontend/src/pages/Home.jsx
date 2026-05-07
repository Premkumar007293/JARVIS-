import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Zap, Terminal } from 'lucide-react';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="home-container">
      <div className="ambient-background"></div>
      
      <main className="hero-section">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="hero-content"
        >
          <div className="logo-orb">
            <div className="orb-inner"></div>
            <div className="orb-outer"></div>
          </div>
          
          <h1 className="hero-title">J.A.R.V.I.S.</h1>
          <p className="hero-subtitle">Just A Rather Very Intelligent System</p>
          
          <div className="hero-description">
            Experience the next generation of voice-activated automation. 
            Secure, autonomous, and intuitive.
          </div>

          <motion.button 
            whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(0, 255, 255, 0.5)" }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/login')}
            className="initiate-btn"
          >
            INITIATE PROTOCOL
          </motion.button>
        </motion.div>

        <div className="features-grid">
          <FeatureCard 
            icon={<Shield size={32} />} 
            title="Secure Identity" 
            description="Biometric encryption for your personal workspace."
            delay={0.2}
          />
          <FeatureCard 
            icon={<Zap size={32} />} 
            title="Voice Command" 
            description="Control your terminal with natural voice interaction."
            delay={0.4}
          />
          <FeatureCard 
            icon={<Terminal size={32} />} 
            title="Automation" 
            description="Execute complex system tasks with single triggers."
            delay={0.6}
          />
        </div>
      </main>

      <footer className="home-footer">
        <p>&copy; 2026 STARK INDUSTRIES | GLOBAL DEFENSE NETWORK</p>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, title, description, delay }) => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ delay, duration: 0.5 }}
    className="feature-card"
  >
    <div className="feature-icon">{icon}</div>
    <h3>{title}</h3>
    <p>{description}</p>
  </motion.div>
);

export default Home;
