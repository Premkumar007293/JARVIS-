import { useState, useEffect, useRef, useCallback } from 'react';

export const useSpeechRecognition = (onCommand) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const recognitionRef = useRef(null);
  const isListeningRef = useRef(false);

  const processCommand = useCallback((text) => {
    // Basic wake word detection
    if (text.includes('hey jarvis') || text.includes('jarvis')) {
      // Extract the command after the wake word
      const triggerIndex = text.indexOf('jarvis') + 'jarvis'.length;
      const command = text.substring(triggerIndex).trim();
      
      if (command) {
        onCommand(command);
      } else {
        // If they just said "Hey Jarvis", we could play a sound or visually indicate readiness
        console.log("Jarvis is listening for the next command...");
      }
    } else if (text.includes('open') || text.includes('write') || text.includes('type') || text.includes('delete')) {
      // Fallback: if they just say "Open notepad" while it's continuously listening
      onCommand(text);
    }
  }, [onCommand]);

  useEffect(() => {
    // Check for browser support
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn("Speech Recognition API is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      isListeningRef.current = true;
      console.log('Voice recognition started. Try speaking into the microphone.');
    };

    recognition.onend = () => {
      setIsListening(false);
      isListeningRef.current = false;
      // Restart automatically to keep listening for "Hey Jarvis"
      if (recognitionRef.current) {
         try {
           recognitionRef.current.start();
         } catch { /* ignore */ }
      }
    };

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      const currentTranscript = finalTranscript || interimTranscript;
      setTranscript(currentTranscript);

      if (finalTranscript) {
        processCommand(finalTranscript.toLowerCase());
      }
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error', event.error);
      if (event.error === 'not-allowed') {
        recognitionRef.current = null;
      }
      if (event.error === 'network') {
        // Prevent rapid infinite loop on network errors
        recognitionRef.current = null;
        setIsListening(false);
        console.warn("Network error: Please ensure you are connected to the internet, or try opening http://localhost:5173 in Chrome instead of Electron.");
      }
    };

    recognitionRef.current = recognition;
    
    // Start listening
    try {
      recognition.start();
    } catch { /* ignore */ }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
    };
  }, [processCommand]);

  return { isListening, transcript };
};
