import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import './VoiceVisualization.css';

const VoiceVisualization = ({ isActive, volume = 0.5, onClose }) => {
  // Use state to smooth volume changes
  const [smoothVolume, setSmoothVolume] = useState(volume);
  
  // Smooth volume changes using an effect
  useEffect(() => {
    if (!isActive) return;
    
    // Gradually adjust the volume for smoother transitions
    const interval = setInterval(() => {
      setSmoothVolume(current => {
        // Move current value toward target (volume) smoothly
        const diff = volume - current;
        return current + (diff * 0.2);
      });
    }, 50);
    
    return () => clearInterval(interval);
  }, [isActive, volume]);
  
  // Calculate size and glow intensity based on volume
  const size = 100 + (smoothVolume * 80); // More pronounced size change
  const glowIntensity = 20 + (smoothVolume * 10); // Glow increases with volume
  
  return (
    <div className={`voice-visualization ${isActive ? 'active' : ''}`}>
      {isActive && (
        <>
          <button className="close-btn" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 4L4 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M4 4L12 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <StyledWrapper 
            style={{ 
              '--spinner-size': `${size}px`,
              '--glow-intensity': `${glowIntensity}px`,
              '--animation-speed': `${1.7 - (smoothVolume * 0.5)}s` // Speed up animation with higher volume
            }}
          >
            <div className="spinner">
              <div className="spinner1" />
            </div>
          </StyledWrapper>
          <div className="voice-instruction">
            <p>Speak now...</p>
          </div>
        </>
      )}
    </div>
  );
};

const StyledWrapper = styled.div`
  .spinner {
    background-image: linear-gradient(rgb(186, 66, 255) 35%, rgb(0, 225, 255));
    width: var(--spinner-size, 100px);
    height: var(--spinner-size, 100px);
    animation: spinning82341 var(--animation-speed, 1.7s) linear infinite;
    text-align: center;
    border-radius: 50%;
    filter: blur(1px);
    box-shadow: 0px -5px var(--glow-intensity, 20px) 0px rgb(186, 66, 255), 
                0px 5px var(--glow-intensity, 20px) 0px rgb(0, 225, 255);
  }

  .spinner1 {
    background-color: rgba(36, 36, 36, 0.8);
    width: var(--spinner-size, 100px);
    height: var(--spinner-size, 100px);
    border-radius: 50%;
    filter: blur(10px);
  }

  @keyframes spinning82341 {
    to {
      transform: rotate(360deg);
    }
  }
`;

export default VoiceVisualization; 