import React, { useState, useEffect, useRef } from 'react';
import './VoiceRecognition.css';
import VoiceVisualization from './VoiceVisualization';

const VoiceRecognition = ({ onVoiceEmotionDetected, onTranscriptUpdate }) => {
  const [isListening, setIsListening] = useState(false);
  const [showVisualization, setShowVisualization] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [voiceMetrics, setVoiceMetrics] = useState({
    pitch: 0,
    volume: 0,
    rate: 0
  });
  
  const audioContext = useRef(null);
  const analyzer = useRef(null);
  const mediaStream = useRef(null);
  const recognition = useRef(null);
  const startTime = useRef(null);

  useEffect(() => {
    // Initialize Web Speech API
    if ('webkitSpeechRecognition' in window) {
      recognition.current = new window.webkitSpeechRecognition();
      recognition.current.continuous = true;
      recognition.current.interimResults = true;

      recognition.current.onresult = (event) => {
        const currentTranscript = Array.from(event.results)
          .map(result => result[0].transcript)
          .join('');
        
        setTranscript(currentTranscript);
        onTranscriptUpdate(currentTranscript);
      };

      recognition.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        setShowVisualization(false);
      };
      
      recognition.current.onend = () => {
        setIsListening(false);
        setShowVisualization(false);
      };
    }

    return () => {
      stopListening();
    };
  }, [onTranscriptUpdate]);

  const startListening = async () => {
    try {
      // Show visualization immediately 
      setShowVisualization(true);
      
      // Initialize audio context for voice analysis
      audioContext.current = new (window.AudioContext || window.webkitAudioContext)();
      mediaStream.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Create analyzer node
      analyzer.current = audioContext.current.createAnalyser();
      const source = audioContext.current.createMediaStreamSource(mediaStream.current);
      source.connect(analyzer.current);
      
      // Start speech recognition
      if (recognition.current) {
        recognition.current.start();
      }
      
      // Set start time for speech rate calculation
      startTime.current = Date.now();
      
      setIsListening(true);
      analyzeVoice();
    } catch (error) {
      console.error('Error starting voice recognition:', error);
      setShowVisualization(false);
    }
  };

  const stopListening = () => {
    if (recognition.current) {
      recognition.current.stop();
    }
    
    if (mediaStream.current) {
      mediaStream.current.getTracks().forEach(track => track.stop());
    }
    
    if (audioContext.current) {
      audioContext.current.close();
    }
    
    setIsListening(false);
    setShowVisualization(false);
  };

  const handleCloseVisualization = () => {
    stopListening();
  };

  const analyzeVoice = () => {
    if (!analyzer.current || !isListening) return;

    const dataArray = new Float32Array(analyzer.current.frequencyBinCount);
    analyzer.current.getFloatTimeDomainData(dataArray);

    // Calculate voice metrics
    const pitch = calculatePitch(dataArray);
    const volume = calculateVolume(dataArray);
    const rate = calculateSpeechRate(transcript);

    setVoiceMetrics({ pitch, volume, rate });

    // Analyze emotion based on voice metrics
    const emotion = determineEmotion(pitch, volume, rate);
    onVoiceEmotionDetected(emotion);

    // Continue analyzing if still listening
    if (isListening) {
      requestAnimationFrame(analyzeVoice);
    }
  };

  const calculatePitch = (dataArray) => {
    // Simple pitch calculation based on zero crossings
    let zeroCrossings = 0;
    for (let i = 1; i < dataArray.length; i++) {
      if (dataArray[i - 1] < 0 && dataArray[i] >= 0) {
        zeroCrossings++;
      }
    }
    return (zeroCrossings * audioContext.current.sampleRate) / (2 * dataArray.length);
  };

  const calculateVolume = (dataArray) => {
    // Calculate RMS volume
    const sum = dataArray.reduce((acc, val) => acc + (val * val), 0);
    return Math.sqrt(sum / dataArray.length);
  };

  const calculateSpeechRate = (text) => {
    // Calculate words per minute
    const words = text.trim().split(/\s+/).length;
    const minutes = isListening && startTime.current ? (Date.now() - startTime.current) / 60000 : 0;
    return minutes > 0 ? words / minutes : 0;
  };

  const determineEmotion = (pitch, volume, rate) => {
    // Emotion detection based on voice metrics
    let emotion = {
      primary: 'neutral',
      confidence: 0.7,
      intensity: 0.5,
      variant: 'detected'
    };

    // High pitch + high volume + fast rate = excited/happy
    if (pitch > 200 && volume > 0.5 && rate > 150) {
      emotion = {
        primary: 'happy',
        confidence: 0.85,
        intensity: 0.8,
        variant: 'excited'
      };
    }
    // Low pitch + low volume + slow rate = sad
    else if (pitch < 150 && volume < 0.3 && rate < 100) {
      emotion = {
        primary: 'sad',
        confidence: 0.8,
        intensity: 0.7,
        variant: 'down'
      };
    }
    // High volume + medium-high pitch = angry
    else if (volume > 0.7 && pitch > 180) {
      emotion = {
        primary: 'angry',
        confidence: 0.9,
        intensity: 0.9,
        variant: 'intense'
      };
    }

    return emotion;
  };

  return (
    <>
      <div className="voice-recognition">
        <button 
          className={`voice-button ${isListening ? 'listening' : ''}`}
          onClick={isListening ? stopListening : startListening}
        >
          {isListening ? 'Stop Listening' : 'Start Voice Input'}
        </button>
        
        {isListening && (
          <div className="voice-metrics">
            <div className="metric">
              <label>Pitch:</label>
              <div className="meter">
                <div className="meter-fill" style={{ width: `${(voiceMetrics.pitch / 300) * 100}%` }}></div>
              </div>
            </div>
            <div className="metric">
              <label>Volume:</label>
              <div className="meter">
                <div className="meter-fill" style={{ width: `${voiceMetrics.volume * 100}%` }}></div>
              </div>
            </div>
            <div className="metric">
              <label>Speech Rate:</label>
              <div className="meter">
                <div className="meter-fill" style={{ width: `${(voiceMetrics.rate / 200) * 100}%` }}></div>
              </div>
            </div>
          </div>
        )}
        
        {transcript && (
          <div className="transcript">
            <p>{transcript}</p>
          </div>
        )}
      </div>
      
      {/* Add the voice visualization component */}
      <VoiceVisualization 
        isActive={showVisualization} 
        volume={voiceMetrics.volume}
        onClose={handleCloseVisualization}
      />
    </>
  );
};

export default VoiceRecognition; 