import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import './AdvancedEmotionDetector.css';

const EMOTIONS = {
  happy: {
    primary: 'happy',
    variants: ['excited', 'content', 'pleased', 'grateful'],
    emoji: '😊',
    color: '#4ade80'
  },
  sad: {
    primary: 'sad',
    variants: ['disappointed', 'lonely', 'hopeless', 'melancholic'],
    emoji: '😢',
    color: '#60a5fa'
  },
  anger: {
    primary: 'angry',
    variants: ['frustrated', 'annoyed', 'irritated', 'furious'],
    emoji: '😠',
    color: '#f87171'
  },
  anxious: {
    primary: 'anxious',
    variants: ['worried', 'nervous', 'scared', 'stressed'],
    emoji: '😰',
    color: '#fbbf24'
  },
  neutral: {
    primary: 'neutral',
    variants: ['calm', 'indifferent', 'composed', 'reserved'],
    emoji: '😐',
    color: '#9ca3af'
  },
  surprised: {
    primary: 'surprised',
    variants: ['astonished', 'amazed', 'shocked', 'startled'],
    emoji: '😲',
    color: '#a78bfa'
  }
};

const AdvancedEmotionDetector = ({ 
  textContent, 
  faceEmotion, 
  voiceEmotion, 
  onEmotionDetected 
}) => {
  const [detectedEmotion, setDetectedEmotion] = useState(null);
  const [confidenceScores, setConfidenceScores] = useState({});
  const [emotionIntensity, setEmotionIntensity] = useState(0);

  useEffect(() => {
    analyzeEmotions();
  }, [textContent, faceEmotion, voiceEmotion]);

  const analyzeEmotions = () => {
    // Initialize confidence scores
    const scores = {};
    let totalConfidence = 0;
    let dominantEmotion = null;
    let maxConfidence = 0;

    // Analyze text content
    if (textContent) {
      const textEmotions = analyzeTextEmotions(textContent);
      Object.keys(textEmotions).forEach(emotion => {
        // Ensure we're using the correct emotion key
        const emotionKey = emotion === 'anger' ? 'anger' : emotion;
        scores[emotionKey] = (scores[emotionKey] || 0) + textEmotions[emotion] * 0.4; // Text weight: 40%
      });
    }

    // Include face emotion
    if (faceEmotion) {
      const emotionKey = faceEmotion === 'angry' ? 'anger' : faceEmotion;
      scores[emotionKey] = (scores[emotionKey] || 0) + 0.4; // Face weight: 40%
    }

    // Include voice emotion
    if (voiceEmotion) {
      const emotionKey = voiceEmotion === 'angry' ? 'anger' : voiceEmotion;
      scores[emotionKey] = (scores[emotionKey] || 0) + 0.2; // Voice weight: 20%
    }

    console.log('Final scores before normalization:', scores); // Debug log

    // Calculate total confidence and find dominant emotion
    Object.entries(scores).forEach(([emotion, score]) => {
      totalConfidence += score;
      if (score > maxConfidence) {
        maxConfidence = score;
        dominantEmotion = emotion;
      }
    });

    // Normalize scores to percentages
    Object.keys(scores).forEach(emotion => {
      scores[emotion] = Math.round((scores[emotion] / totalConfidence) * 100);
    });

    console.log('Final normalized scores:', scores); // Debug log
    console.log('Dominant emotion:', dominantEmotion); // Debug log

    setConfidenceScores(scores);
    setDetectedEmotion(dominantEmotion);
    setEmotionIntensity(maxConfidence * 100);

    if (dominantEmotion && onEmotionDetected) {
      const emotionData = {
        primary: EMOTIONS[dominantEmotion].primary,
        variant: getEmotionVariant(dominantEmotion, maxConfidence),
        intensity: Math.round(maxConfidence * 100),
        confidence: scores[dominantEmotion]
      };
      console.log('Emitting emotion data:', emotionData); // Debug log
      onEmotionDetected(emotionData);
    }
  };

  const analyzeTextEmotions = (text) => {
    const scores = {};
    const lowercaseText = text.toLowerCase();

    // Emotion keywords and their variations - aligned with EMOTIONS object structure
    const emotionKeywords = {
      anger: [
        'angry', 'mad', 'furious', 'upset', 'rage', 'hate', 
        'irritated', 'annoyed', 'frustrated', 'i am angry'
      ],
      happy: [
        'happy', 'glad', 'joy', 'excited', 'wonderful', 'great',
        'delighted', 'pleased', 'cheerful', 'i am happy'
      ],
      sad: [
        'sad', 'unhappy', 'depressed', 'down', 'miserable', 
        'lonely', 'heartbroken', 'disappointed', 'i am sad'
      ],
      anxious: [
        'anxious', 'worried', 'nervous', 'scared', 'afraid',
        'stressed', 'uneasy', 'fearful', 'i am anxious'
      ],
      neutral: [
        'okay', 'fine', 'alright', 'normal', 'neutral',
        'calm', 'relaxed', 'i am okay', 'i am fine'
      ]
    };

    // Check for direct emotion statements first (highest priority)
    for (const [emotion, keywords] of Object.entries(emotionKeywords)) {
      for (const keyword of keywords) {
        if (lowercaseText.includes(keyword)) {
          // Direct statements get higher scores
          if (keyword.startsWith('i am ')) {
            // Map 'anger' to the correct emotion key in EMOTIONS object
            const emotionKey = emotion === 'anger' ? 'anger' : emotion;
            scores[emotionKey] = (scores[emotionKey] || 0) + 1.0;
          } else {
            const emotionKey = emotion === 'anger' ? 'anger' : emotion;
            scores[emotionKey] = (scores[emotionKey] || 0) + 0.5;
          }
        }
      }
    }

    // If no emotions detected, default to neutral
    if (Object.keys(scores).length === 0) {
      scores.neutral = 0.5;
    }

    console.log('Detected emotions:', scores); // Debug log
    return scores;
  };

  const getEmotionVariant = (emotion, intensity) => {
    const variants = EMOTIONS[emotion].variants;
    const index = Math.min(
      Math.floor(intensity * variants.length),
      variants.length - 1
    );
    return variants[index];
  };

  return (
    <motion.div
      className="advanced-emotion-detector"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {detectedEmotion && (
        <>
          <div className="emotion-header">
            <span className="emotion-emoji">{EMOTIONS[detectedEmotion].emoji}</span>
            <h4 className="emotion-title">
              {EMOTIONS[detectedEmotion].primary}
              <span className="emotion-variant">
                ({getEmotionVariant(detectedEmotion, emotionIntensity / 100)})
              </span>
            </h4>
          </div>

          <div className="confidence-scores">
            {Object.entries(confidenceScores)
              .sort(([, a], [, b]) => b - a)
              .map(([emotion, score]) => (
                <div key={emotion} className="confidence-bar">
                  <div className="confidence-label">
                    <span>{EMOTIONS[emotion].emoji}</span>
                    <span>{EMOTIONS[emotion].primary}</span>
                  </div>
                  <div className="confidence-track">
                    <motion.div
                      className="confidence-fill"
                      initial={{ width: 0 }}
                      animate={{ width: `${score}%` }}
                      style={{ 
                        backgroundColor: EMOTIONS[emotion].color,
                        opacity: score / 100
                      }}
                    />
                    <span className="confidence-value">{score}%</span>
                  </div>
                </div>
              ))}
          </div>

          <div className="emotion-intensity">
            <label>Intensity</label>
            <div className="intensity-bar">
              <motion.div
                className="intensity-fill"
                initial={{ width: 0 }}
                animate={{ width: `${emotionIntensity}%` }}
                style={{ backgroundColor: EMOTIONS[detectedEmotion].color }}
              />
              <span className="intensity-value">{Math.round(emotionIntensity)}%</span>
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
};

export default AdvancedEmotionDetector; 