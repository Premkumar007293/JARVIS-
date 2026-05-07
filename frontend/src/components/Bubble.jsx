import { motion } from 'framer-motion';
import { Mic, Activity } from 'lucide-react';
import './Bubble.css';

const Bubble = ({ isListening, statusText, commandStatus }) => {
  return (
    <div className={`bubble-container ${isListening ? 'listening' : ''} ${commandStatus}`}>
      <motion.div 
        className="bubble-core"
        animate={{
          scale: isListening ? [1, 1.1, 1] : 1,
          boxShadow: isListening 
            ? "0 0 40px rgba(0, 255, 255, 0.8), inset 0 0 20px rgba(0, 255, 255, 0.5)" 
            : "0 0 20px rgba(0, 200, 255, 0.3), inset 0 0 10px rgba(0, 200, 255, 0.2)"
        }}
        transition={{
          repeat: isListening ? Infinity : 0,
          duration: 1.5,
          ease: "easeInOut"
        }}
      >
        <div className="icon-container">
          {isListening ? (
            <Activity className="icon pulse-icon" size={32} color="#0ff" />
          ) : (
            <Mic className="icon" size={32} color="rgba(0, 255, 255, 0.7)" />
          )}
        </div>
      </motion.div>
      <div className="status-text">
        {statusText || (isListening ? "Listening..." : "Ready")}
      </div>
    </div>
  );
};

export default Bubble;
