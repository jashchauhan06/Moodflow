import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import ChatbotIcon from "../components/ChatbotIcon";

const ChatMessage = ({ chat, isBotTyping }) => {
  const [displayedText, setDisplayedText] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [reactions, setReactions] = useState({});

  // Reset typing animation when a new bot message is received
  useEffect(() => {
    if (chat.role === "model") {
      setDisplayedText("");
      setCurrentIndex(0);
    }
  }, [chat.text, chat.role]);

  // Typing animation for bot messages
  useEffect(() => {
    if (chat.role === "model" && currentIndex < chat.text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText((prev) => prev + chat.text[currentIndex]);
        setCurrentIndex((prev) => prev + 1);
      }, 30);
      return () => clearTimeout(timeout);
    }
  }, [chat.text, currentIndex, chat.role]);

  // Enhanced emotion display logic
  const getEmotionDisplay = () => {
    // If no emotion data is present, return null
    if (!chat.emotion && !chat.detailedEmotion) return null;
    
    try {
      // Create emotion object with fallbacks
      let emotion;
      
      if (chat.detailedEmotion && typeof chat.detailedEmotion === 'object') {
        emotion = chat.detailedEmotion;
      } else if (chat.emotion && typeof chat.emotion === 'string') {
        emotion = {
          primary: chat.emotion,
          variant: 'default',
          intensity: 70,
          confidence: 80
        };
      } else {
        // Default fallback
        emotion = {
          primary: 'neutral',
          variant: 'calm',
          intensity: 50,
          confidence: 70
        };
      }

      // Ensure emotion.primary is a valid string
      if (!emotion.primary || typeof emotion.primary !== 'string') {
        emotion.primary = 'neutral';
      }

      // Convert emotion to lowercase for consistent mapping
      emotion.primary = emotion.primary.toLowerCase();

      const emotionMap = {
        happy: { emoji: "😊", color: "#4ade80" },
        sad: { emoji: "😢", color: "#60a5fa" },
        angry: { emoji: "😠", color: "#f87171" },
        anger: { emoji: "😠", color: "#f87171" },
        anxious: { emoji: "😰", color: "#fbbf24" },
        neutral: { emoji: "😐", color: "#9ca3af" },
        surprised: { emoji: "😲", color: "#a78bfa" }
      };

      // Use neutral as fallback if emotion is not in map
      if (!emotionMap[emotion.primary]) {
        emotion.primary = 'neutral';
      }

      const emotionStyle = {
        background: `linear-gradient(135deg, ${emotionMap[emotion.primary].color}10, ${emotionMap[emotion.primary].color}20)`,
        border: `1px solid ${emotionMap[emotion.primary].color}40`,
        padding: "6px 10px",
        borderRadius: "12px",
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        marginTop: "8px",
        boxShadow: `0 2px 4px ${emotionMap[emotion.primary].color}10`
      };

      return (
        <motion.div
          className="emotion-badge"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.2 }}
          style={emotionStyle}
        >
          <span style={{ fontSize: "1.1em" }}>{emotionMap[emotion.primary].emoji}</span>
          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            <span style={{ 
              fontWeight: 500,
              color: emotionMap[emotion.primary].color,
              fontSize: "0.9em"
            }}>
              {emotion.primary.charAt(0).toUpperCase() + emotion.primary.slice(1)}
              {emotion.variant && emotion.variant !== 'default' && (
                <span style={{ 
                  color: "#6b7280", 
                  marginLeft: "4px", 
                  fontSize: "0.9em",
                  fontWeight: "normal"
                }}>
                  ({emotion.variant})
                </span>
              )}
            </span>
            {emotion.intensity > 0 && (
              <div style={{ 
                fontSize: "0.75em", 
                color: "#6b7280",
                opacity: 0.8
              }}>
                Intensity: {emotion.intensity}% • Confidence: {emotion.confidence}%
              </div>
            )}
          </div>
        </motion.div>
      );
    } catch (error) {
      console.error("Error in getEmotionDisplay:", error);
      return null;
    }
  };

  // Handle file preview errors
  const handleFileError = (e) => {
    e.target.style.display = "none";
  };

  // Handle reactions
  const handleReaction = (emoji) => {
    setReactions((prev) => ({ ...prev, [chat.id]: emoji }));
  };

  // Format timestamp
  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <motion.div
      className={`message ${chat.role === "model" ? "bot-message" : "user-message"}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      {chat.role === "model" && <ChatbotIcon />}

      <div className="message-content">
        {chat.file && (
          <div className="message-with-file">
            {chat.file.isImage ? (
              <div className="image-preview">
                <img 
                  src={chat.file.data} 
                  alt={chat.file.name}
                  className="message-image"
                />
                <span className="file-name">{chat.file.name}</span>
              </div>
            ) : (
              <div className="file-preview">
                <span className="file-icon">📎</span>
                <span className="file-name">{chat.file.name}</span>
              </div>
            )}
          </div>
        )}

        {chat.text && (
          <motion.p
            className="message-text"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            onClick={() => navigator.clipboard.writeText(chat.text)}
            style={{ cursor: "pointer" }}
          >
            {chat.role === "model" ? displayedText : chat.text}
          </motion.p>
        )}

        {chat.role === "model" && getEmotionDisplay()}

        {chat.voice && (
          <audio controls src={chat.voice.url} className="voice-message">
            Your browser does not support the audio element.
          </audio>
        )}

        {chat.timestamp && (
          <motion.span
            className="message-timestamp"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            {formatTimestamp(chat.timestamp)}
          </motion.span>
        )}
      </div>
    </motion.div>
  );
};

export default ChatMessage;