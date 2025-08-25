import React, { useState, useRef, useEffect } from 'react';
import VoiceVisualization from './VoiceVisualization';

const ChatForm = ({ chatHistory, generateBotResponse, voiceTranscript }) => {
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const fileInputRef = useRef(null);
  const [attachedFile, setAttachedFile] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [showVoiceVisualization, setShowVoiceVisualization] = useState(false);
  const recognitionRef = useRef(null);
  const [voiceVolume, setVoiceVolume] = useState(0.5);
  const audioContext = useRef(null);
  const analyzerRef = useRef(null);
  const mediaStreamRef = useRef(null);

  useEffect(() => {
    // Initialize speech recognition
    if ('webkitSpeechRecognition' in window) {
      recognitionRef.current = new webkitSpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setMessage(transcript);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        setShowVoiceVisualization(false);
        stopAudioAnalysis();
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
        setShowVoiceVisualization(false);
        stopAudioAnalysis();
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      stopAudioAnalysis();
    };
  }, []);

  useEffect(() => {
    // Update message when voiceTranscript changes
    if (voiceTranscript && voiceTranscript.trim().length > 0) {
      setMessage(voiceTranscript);
    }
  }, [voiceTranscript]);

  // Set up audio analysis for volume
  const setupAudioAnalysis = async () => {
    try {
      audioContext.current = new (window.AudioContext || window.webkitAudioContext)();
      mediaStreamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Create analyzer node
      analyzerRef.current = audioContext.current.createAnalyser();
      const source = audioContext.current.createMediaStreamSource(mediaStreamRef.current);
      source.connect(analyzerRef.current);
      
      // Start analyzing
      analyzeVolume();
    } catch (error) {
      console.error('Error setting up audio analysis:', error);
    }
  };

  const stopAudioAnalysis = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
    }
    
    if (audioContext.current) {
      audioContext.current.close().catch(e => console.error(e));
    }
  };

  const analyzeVolume = () => {
    if (!analyzerRef.current || !isListening) return;

    const dataArray = new Float32Array(analyzerRef.current.frequencyBinCount);
    analyzerRef.current.getFloatTimeDomainData(dataArray);

    // Calculate RMS volume
    const sum = dataArray.reduce((acc, val) => acc + (val * val), 0);
    const volume = Math.sqrt(sum / dataArray.length);
    setVoiceVolume(volume);

    // Continue analyzing if still listening
    if (isListening) {
      requestAnimationFrame(analyzeVolume);
    }
  };

  const toggleVoiceRecognition = async () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in your browser.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setShowVoiceVisualization(false);
      stopAudioAnalysis();
    } else {
      try {
        // Show visualization first
        setShowVoiceVisualization(true);
        
        // Setup audio analysis for volume
        await setupAudioAnalysis();
        
        // Start speech recognition
        recognitionRef.current.start();
        setIsListening(true);
      } catch (error) {
        console.error('Error starting voice recognition:', error);
        setShowVoiceVisualization(false);
      }
    }
  };

  const handleCloseVisualization = () => {
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
    setShowVoiceVisualization(false);
    stopAudioAnalysis();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim() && !attachedFile) return;

    const newMessage = {
      role: 'user',
      text: message,
      file: attachedFile
    };

    generateBotResponse([...chatHistory, newMessage]);
    setMessage('');
    setAttachedFile(null);
  };

  const handleFileInput = (e) => {
    const file = e.target.files[0];
    if (file) {
      const isImage = file.type.startsWith('image/');
      const fileReader = new FileReader();

      fileReader.onload = (e) => {
        const fileData = {
          name: file.name,
          type: file.type,
          size: file.size,
          data: e.target.result,
          isImage
        };
        setAttachedFile(fileData);
      };

      if (isImage) {
        fileReader.readAsDataURL(file);
      } else {
        fileReader.readAsText(file);
      }
    }
  };

  const handleAttachClick = () => {
    fileInputRef.current.click();
  };

  const removeAttachment = () => {
    setAttachedFile(null);
    fileInputRef.current.value = '';
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <>
      <form className="chat-form" onSubmit={handleSubmit}>
        <input 
          type="file"
          ref={fileInputRef}
          onChange={handleFileInput}
          style={{ display: 'none' }}
          accept="image/*,.txt,.pdf,.doc,.docx"
        />
        
        <div className="input-container">
          <input
            type="text"
            className="message-input"
            placeholder="Enter a message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyPress}
          />
        </div>

        {attachedFile && (
          <div className="file-preview">
            {attachedFile.isImage ? (
              <img 
                src={attachedFile.data} 
                alt="Preview" 
                className="file-thumbnail"
              />
            ) : (
              <span>{attachedFile.name}</span>
            )}
            <button 
              type="button" 
              onClick={removeAttachment}
              className="remove-file"
            >
              ×
            </button>
          </div>
        )}

        <button 
          type="button" 
          className="material-symbols-outlined"
          onClick={handleAttachClick}
        >
          attach_file
        </button>

        <button
          type="button"
          className={`material-symbols-outlined ${isListening ? 'listening' : ''}`}
          onClick={toggleVoiceRecognition}
          title="Voice Input"
        >
          {isListening ? 'mic' : 'mic_none'}
        </button>

        <button type="submit" className="material-symbols-outlined send-button">
          send
        </button>
      </form>
      
      {/* Add Voice Visualization */}
      <VoiceVisualization 
        isActive={showVoiceVisualization}
        volume={voiceVolume}
        onClose={handleCloseVisualization}
      />
    </>
  );
};

export default ChatForm;