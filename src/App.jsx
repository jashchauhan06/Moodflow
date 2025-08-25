import React, { useEffect, useRef, useState } from "react";
import { Routes, Route } from 'react-router-dom';
import ChatbotIcon from "./components/ChatbotIcon";
import ChatForm from "./components/ChatForm";
import ChatMessage from "./components/ChatMessage";
import FaceRecognition from "./components/FaceRecognition";
import EmotionAnalytics from './components/EmotionAnalytics';
import AdvancedEmotionDetector from './components/AdvancedEmotionDetector';
import VoiceRecognition from './components/VoiceRecognition';
import TopRightAuthButtons from '../login-system/components/TopRightAuthButtons';
import Login from '../login-system/components/Login';
import Signup from '../login-system/components/Signup';
import ForgotPassword from '../login-system/components/ForgotPassword';
import ResetPassword from '../login-system/components/ResetPassword';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { useAuth } from '../login-system/hooks/useAuth.jsx';
import './index.css';
import './mobile.css';

const App = () => {
  const [chatHistory, setChatHistory] = useState([]);
  const [showChatbot, setShowChatbot] = useState(false);
  const chatBodyRef = useRef(null);
  const [useFaceRecognition, setUseFaceRecognition] = useState(false);
  const [currentEmotion, setCurrentEmotion] = useState(null);
  const lastEmotionUpdate = useRef(Date.now());
  const emotionDebounceTime = 15000; // 15 seconds delay
  const [attachedFile, setAttachedFile] = useState(null);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [detailedEmotion, setDetailedEmotion] = useState(null);
  const lastEmotionValue = useRef(null);
  const emotionConfirmCount = useRef(0);
  const [useVoiceRecognition, setUseVoiceRecognition] = useState(false);
  const { currentUser } = useAuth();
  const [initialGreeting] = useState(() => {
    const greetings = [
      { text: "Hey there! 👋 How can I help you today?", variant: "welcoming" },
      { text: "Hello! ✨ Ready to chat with you!", variant: "friendly" },
      { text: "Hi! 🌟 What's on your mind?", variant: "open" },
      { text: "Greetings! 💫 How are you today?", variant: "caring" },
      { text: "Welcome! 🎈 Let's have a great conversation!", variant: "cheerful" },
      { text: "Hey! 🌺 Nice to see you!", variant: "warm" },
      { text: "Hi there! ⭐ How can I assist you?", variant: "helpful" },
      { text: "Hello there! 🌸 Ready when you are!", variant: "engaging" }
    ];
    
    return greetings[Math.floor(Math.random() * greetings.length)];
  });

  const [voiceTranscript, setVoiceTranscript] = useState('');

  // Listen for user logout event to clear the display
  useEffect(() => {
    const handleLogout = () => {
      // Clear displayed chat history on logout
      setChatHistory([]);
      // Also remove anonymous chat history to prevent it from showing up in the next session
      localStorage.removeItem("chatHistory");
    };
    
    window.addEventListener('user-logout', handleLogout);
    
    return () => {
      window.removeEventListener('user-logout', handleLogout);
    };
  }, []);

  // Load chat history from localStorage when component mounts or user changes
  useEffect(() => {
    if (currentUser) {
      // Load user-specific chat history
      const userHistoryKey = `chatHistory_${currentUser.id}`;
      const savedHistory = localStorage.getItem(userHistoryKey);
      if (savedHistory) {
        setChatHistory(JSON.parse(savedHistory));
      } else {
        // Clear chat history if no saved history for this user
        setChatHistory([]);
      }
    } else {
      // When not logged in, start with empty chat
      setChatHistory([]);
    }
  }, [currentUser]);

  const updateChatHistory = (newMessage) => {
    setChatHistory(prevHistory => {
      const updatedHistory = [...prevHistory, newMessage];
      
      if (currentUser) {
        // Save user-specific chat history
        const userHistoryKey = `chatHistory_${currentUser.id}`;
        localStorage.setItem(userHistoryKey, JSON.stringify(updatedHistory));
      } else {
        // Save anonymous chat history
        localStorage.setItem("chatHistory", JSON.stringify(updatedHistory));
      }
      
      return updatedHistory;
    });
  };

  const clearChatHistory = () => {
    setChatHistory([]);
    
    if (currentUser) {
      // Clear user-specific chat history
      const userHistoryKey = `chatHistory_${currentUser.id}`;
      localStorage.removeItem(userHistoryKey);
    } else {
      // Clear anonymous chat history
      localStorage.removeItem("chatHistory");
    }
  };

  const handleEmotionDetected = (emotion) => {
    const now = Date.now();
    
    // Check if the same emotion is being detected consistently
    if (lastEmotionValue.current === emotion.primary) {
      emotionConfirmCount.current++;
    } else {
      emotionConfirmCount.current = 1;
      lastEmotionValue.current = emotion.primary;
    }

    // Only update emotion if face recognition is enabled and we have a valid emotion
    if (useFaceRecognition && emotion.primary) {
      const detailedEmotionObj = {
        primary: emotion.primary,
        variant: 'detected',
        intensity: emotion.intensity || 75,
        confidence: emotion.confidence || 85
      };
      
      // Update immediately if:
      // 1. It's the first emotion (currentEmotion is null)
      // 2. We've detected the same emotion multiple times
      // 3. Enough time has passed since last update
      if (currentEmotion === null || 
          emotionConfirmCount.current >= 2 || 
          now - lastEmotionUpdate.current >= emotionDebounceTime) {
        
        setDetailedEmotion(detailedEmotionObj);
        setCurrentEmotion(detailedEmotionObj.primary);
        lastEmotionUpdate.current = now;
        emotionConfirmCount.current = 0;

        // Update the most recent user message with the new emotion
        setChatHistory(prevHistory => {
          const updatedHistory = [...prevHistory];
          
          // Find the last user message index
          let lastUserMessageIndex = -1;
          for (let i = updatedHistory.length - 1; i >= 0; i--) {
            if (updatedHistory[i].role === 'user') {
              lastUserMessageIndex = i;
              break;
            }
          }
          
          if (lastUserMessageIndex !== -1) {
            updatedHistory[lastUserMessageIndex] = {
              ...updatedHistory[lastUserMessageIndex],
              emotion: detailedEmotionObj.primary,
              detailedEmotion: detailedEmotionObj
            };
          }
          
          // Also update the bot's response to match the user's emotion
          let lastBotMessageIndex = -1;
          for (let i = updatedHistory.length - 1; i >= 0; i--) {
            if (updatedHistory[i].role === 'model') {
              lastBotMessageIndex = i;
              break;
            }
          }
          
          if (lastBotMessageIndex !== -1) {
            updatedHistory[lastBotMessageIndex] = {
              ...updatedHistory[lastBotMessageIndex],
              emotion: detailedEmotionObj.primary,
              detailedEmotion: {
                ...detailedEmotionObj,
                variant: 'empathetic'
              }
            };
          }
          
          if (currentUser) {
            // Save user-specific chat history
            const userHistoryKey = `chatHistory_${currentUser.id}`;
            localStorage.setItem(userHistoryKey, JSON.stringify(updatedHistory));
          } else {
            // Save anonymous chat history
            localStorage.setItem("chatHistory", JSON.stringify(updatedHistory));
          }
          
          return updatedHistory;
        });
      }
    }
  };

  const setEmotionWithDebounce = (newEmotion) => {
    const now = Date.now();
    if (now - lastEmotionUpdate.current >= emotionDebounceTime) {
      setCurrentEmotion(newEmotion);
      lastEmotionUpdate.current = now;
    }
  };

  // Handle file attachment
  const handleFileAttachment = (file) => {
    if (file) {
      // Check file type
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

  // Handle file message
  const handleFileMessage = (fileData) => {
    const messageText = fileData.isImage 
      ? `Sent an image: ${fileData.name}`
      : `Sent a file: ${fileData.name}`;

    const message = {
      role: 'user',
      text: messageText,
      file: fileData,
      emotion: currentEmotion || 'neutral'
    };

    updateChatHistory(message);
    setAttachedFile(null);
  };

  // Modified generateBotResponse to handle files
  const generateBotResponse = async (history) => {
    const lastMessage = history[history.length - 1];
    
    // If it's a file message, handle it differently
    if (lastMessage.file) {
      try {
        // Add the user's file message to chat history first
        await new Promise(resolve => {
          updateChatHistory(lastMessage);
          resolve();
        });

        // Generate appropriate response for file type
        let responseText = "";
        if (lastMessage.file.isImage) {
          responseText = "I've received your image. While I can acknowledge it, I can't analyze its contents in detail yet. Is there anything specific about the image you'd like to discuss?";
        } else {
          responseText = `I've received your file "${lastMessage.file.name}". Would you like to discuss its contents?`;
        }

        // Add bot's response to chat history
        updateChatHistory({
          role: "model",
          text: responseText,
          emotion: currentEmotion || "neutral"
        });
        return;
      } catch (error) {
        console.error("File handling error:", error);
        updateChatHistory({
          role: "model",
          text: "⚠️ Sorry, I had trouble processing your file. Please try again.",
          emotion: "neutral"
        });
        return;
      }
    }

    // Regular message handling continues here...
    const formattedHistory = history.map(({ role, text }) => ({
      role,
      parts: [{ text }],
    }));

    const requestOptions = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: formattedHistory }),
    };

    try {
      // Regular message handling continues here...
      const userText = history[history.length - 1].text.toLowerCase();
      let userEmotion = null;
      let userDetailedEmotion = null;

      // Check if face recognition is enabled
      if (!useFaceRecognition) {
        // Only use text-based emotion detection when face recognition is off
        const normalizedText = userText.replace(/\s+/g, '').toLowerCase();
        
        if (userText.includes('i am happy') || userText.includes('im happy') || 
            normalizedText.includes('feelinghappy') || normalizedText.includes('feelhappy')) {
          userEmotion = 'happy';
          userDetailedEmotion = {
            primary: 'happy',
            variant: 'expressed',
            intensity: 85,
            confidence: 85
          };
        } else if (userText.includes('i am sad') || userText.includes('im sad') || 
                   normalizedText.includes('feelingsad') || normalizedText.includes('feelsad')) {
          userEmotion = 'sad';
          userDetailedEmotion = {
            primary: 'sad',
            variant: 'expressed',
            intensity: 85,
            confidence: 85
          };
        } else if (userText.includes('i am angry') || userText.includes('im angry') ||
                   normalizedText.includes('feelingangry') || normalizedText.includes('feelangry')) {
          userEmotion = 'angry';
          userDetailedEmotion = {
            primary: 'angry',
            variant: 'expressed',
            intensity: 85,
            confidence: 85
          };
        } else if (userText.includes('i am surprised') || userText.includes('im surprised') || 
                   userText.includes('superised') || normalizedText.includes('surprised')) {
          userEmotion = 'surprised';
          userDetailedEmotion = {
            primary: 'surprised',
            variant: 'expressed',
            intensity: 85,
            confidence: 85
          };
        }

        // Update current emotion state if emotion was detected from text
        if (userEmotion) {
          setCurrentEmotion(userEmotion);
          setDetailedEmotion(userDetailedEmotion);
        }
      } else {
        // Use facial emotion when camera is on
        userEmotion = currentEmotion;
        userDetailedEmotion = detailedEmotion;
      }
      
      // Update user message with emotion
      const userMessage = {
        ...history[history.length - 1],
        emotion: userEmotion || currentEmotion || 'neutral',
        detailedEmotion: userDetailedEmotion || {
          primary: userEmotion || currentEmotion || 'neutral',
          variant: useFaceRecognition ? 'detected' : 'expressed',
          intensity: 85,
          confidence: 85
        }
      };

      await new Promise(resolve => {
        updateChatHistory(userMessage);
        resolve();
      });

      // Step 1: Try to get the bot's response from Gemini API
      let apiResponseText = "";
      try {
        const response = await fetch(import.meta.env.VITE_API_URL, requestOptions);
        const data = await response.json();

        if (!response.ok) {
          // Check if it's a quota limit error
          if (data.error?.message?.includes('quota') || data.error?.message?.includes('429') || response.status === 429) {
            throw new Error('QUOTA_LIMIT_EXCEEDED');
          }
          throw new Error(data.error?.message || "Something went wrong!");
        }

        apiResponseText = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
      } catch (error) {
        console.log("API call failed, using fallback responses:", error.message);
        
        // Use fallback responses when API fails
        if (error.message === 'QUOTA_LIMIT_EXCEEDED') {
          apiResponseText = "I'm currently experiencing high demand and can't process your request right now. Let me provide you with some helpful information based on what I can detect about your mood.";
        } else {
          apiResponseText = "I'm having trouble connecting to my AI brain right now, but I can still help you with some general guidance based on your mood.";
        }
      }

      // Set bot's emotion and response based on user's emotion
      const detectedEmotion = userEmotion || currentEmotion || 'neutral';
      let emotionalContext = "";
      let botEmotion = {
        primary: detectedEmotion,
        variant: 'empathetic',
        intensity: 75,
        confidence: 85
      };
      
      // Check if user is asking for tips to overcome emotions
      const isTipRequest = userText.includes('tip') || 
                         userText.includes('help me') || 
                         userText.includes('advice') || 
                         userText.includes('overcome') || 
                         userText.includes('suggestion') || 
                         userText.includes('how to deal with');
      
      // Create emotion-specific tips
      const emotionTips = {
        sad: [
          "Try going for a short walk - even 10 minutes of movement can boost your mood.",
          "Connect with someone you trust and share how you're feeling.",
          "Practice a simple breathing exercise: breathe in for 4 counts, hold for 4, exhale for 6.",
          "Listen to uplifting music that you enjoy.",
          "Be kind to yourself and remember that all emotions are temporary."
        ],
        happy: [
          "Express gratitude by writing down 3 things you're thankful for right now.",
          "Share your positive mood with someone else through a kind gesture.",
          "Take a moment to fully enjoy this feeling and be present in it.",
          "Channel this positive energy into something creative or productive.",
          "Document this moment so you can revisit it when you need a boost later."
        ],
        angry: [
          "Take a timeout and remove yourself from the situation if possible.",
          "Count slowly to 10 before responding to whatever triggered your anger.",
          "Try a physical release like a brisk walk or other exercise.",
          "Write down your thoughts to process them more objectively.",
          "Practice deep breathing: inhale slowly through your nose, exhale through your mouth."
        ],
        surprised: [
          "Give yourself a moment to process the unexpected information.",
          "Write down your initial thoughts and reactions.",
          "Talk through the surprising situation with someone you trust.",
          "Consider different perspectives on what surprised you.",
          "Use this surprise as an opportunity to learn something new."
        ],
        neutral: [
          "Try a mindfulness activity to become more aware of your current state.",
          "Consider setting a small goal to accomplish today.",
          "Engage in something that typically brings you joy.",
          "Connect with nature, even if just looking out a window for a few minutes.",
          "Reach out to someone you haven't spoken with in a while."
        ]
      };
      
      if (isTipRequest) {
        // Provide a random tip from the appropriate emotion category
        const tipList = emotionTips[detectedEmotion] || emotionTips.neutral;
        const randomTip = tipList[Math.floor(Math.random() * tipList.length)];
        
        emotionalContext = `Here's a tip that might help: ${randomTip}`;
        
        if (detectedEmotion === 'sad') {
          botEmotion.variant = 'helpful';
        } else if (detectedEmotion === 'happy') {
          botEmotion.variant = 'encouraging';
        } else if (detectedEmotion === 'angry') {
          botEmotion.variant = 'calming';
        } else if (detectedEmotion === 'surprised') {
          botEmotion.variant = 'thoughtful';
        }
      } else {
        // Enhanced fallback responses when API is not available
        if (!apiResponseText || apiResponseText.includes("high demand") || apiResponseText.includes("trouble connecting")) {
          // Use intelligent fallback responses
          if (detectedEmotion === 'sad') {
            emotionalContext = "I'm really sorry to hear that you're sad. It's okay to feel sad, and I'm here to listen if you want to talk about what's making you feel this way. Sometimes talking things through can help. Would you like to share what's on your mind?";
            botEmotion.variant = 'supportive';
          } else if (detectedEmotion === 'happy') {
            emotionalContext = "That's wonderful to hear! I hope your happiness continues. Is there anything you'd like to talk about or do while you're feeling good? Your positive energy is contagious!";
            botEmotion.variant = 'cheerful';
          } else if (detectedEmotion === 'angry') {
            emotionalContext = "I understand that you're feeling angry. It's a completely normal human emotion. Would you like to talk about what's making you angry? Sometimes just putting your feelings into words can help diffuse the intensity.";
            botEmotion.variant = 'calming';
          } else if (detectedEmotion === 'surprised') {
            emotionalContext = "I notice you seem surprised! That's an interesting reaction. Would you like to share what surprised you? I'm curious to hear more about your experience. Surprises can be opportunities for growth!";
            botEmotion.variant = 'thoughtful';
          } else {
            emotionalContext = "I'm here to listen and support you. How are you feeling today? Sometimes just talking about our emotions can help us understand them better.";
            botEmotion.variant = 'empathetic';
          }
        } else {
          // Use the existing emotional context responses when API is working
          if (detectedEmotion === 'sad') {
            emotionalContext = "I'm really sorry to hear that you're sad. It's okay to feel sad, and I'm here to listen if you want to talk about what's making you feel this way. Sometimes talking things through can help.";
            botEmotion.variant = 'supportive';
          } else if (detectedEmotion === 'happy') {
            emotionalContext = "I'm really happy to hear that you're feeling good! I hope your happiness continues. Is there anything you'd like to talk about or do while you're feeling good?";
            botEmotion.variant = 'cheerful';
          } else if (detectedEmotion === 'angry') {
            emotionalContext = "I understand that you're feeling angry. It's a completely normal human emotion. Would you like to talk about what's making you angry? Sometimes just putting your feelings into words can help.";
            botEmotion.variant = 'calming';
          } else if (detectedEmotion === 'surprised') {
            emotionalContext = "I notice you seem surprised! That's an interesting reaction. Would you like to share what surprised you? I'm curious to hear more about your experience.";
            botEmotion.variant = 'thoughtful';
          }
        }
      }

      // Enhanced response logic with fallback handling
      let botResponseText = "";
      
      if (apiResponseText && !apiResponseText.includes("high demand") && !apiResponseText.includes("trouble connecting")) {
        // Use API response when available
        botResponseText = apiResponseText;
      } else {
        // Use fallback responses when API is not available
        if (isTipRequest) {
          botResponseText = emotionalContext;
        } else {
          // Generate contextual fallback responses based on user input
          const userMessage = userText.toLowerCase();
          
          if (userMessage.includes('hello') || userMessage.includes('hi') || userMessage.includes('hey')) {
            botResponseText = `Hello! I'm here to support you. I can see you're feeling ${detectedEmotion}. How can I help you today?`;
          } else if (userMessage.includes('how are you')) {
            botResponseText = "I'm doing well, thank you for asking! I'm here to support you and help you navigate your emotions. How are you feeling right now?";
          } else if (userMessage.includes('thank')) {
            botResponseText = "You're very welcome! I'm glad I could help. Is there anything else you'd like to talk about or any other way I can support you?";
          } else if (userMessage.includes('bye') || userMessage.includes('goodbye')) {
            botResponseText = "Take care! Remember that it's okay to feel your emotions, and I'm here whenever you need support. Have a wonderful day!";
          } else if (userMessage.includes('help')) {
            botResponseText = "I'm here to help! I can provide emotional support, give you tips for managing different emotions, and just listen when you need someone to talk to. What would be most helpful for you right now?";
          } else {
            // Use the emotional context as fallback
            botResponseText = emotionalContext;
          }
        }
      }

      // Add bot's response to chat history with matching emotion
      updateChatHistory({ 
        role: "model", 
        text: botResponseText,
        emotion: detectedEmotion,
        detailedEmotion: botEmotion
      });
    } catch (error) {
      console.error("API Error:", error);
      updateChatHistory({ 
        role: "model", 
        text: "⚠️ Sorry, something went wrong. Please try again.",
        emotion: "neutral",
        detailedEmotion: null
      });
    }
  };

  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    document.body.classList.toggle("dark-mode", darkMode);
  }, [darkMode]);

  useEffect(() => {
    if (chatBodyRef.current) {
      const scrollTimeout = setTimeout(() => {
        if (chatBodyRef.current) {  // Additional check in case component unmounted
          chatBodyRef.current.scrollTo({
            top: chatBodyRef.current.scrollHeight,
            behavior: "smooth",
          });
        }
      }, 100);  // Small delay to ensure content is rendered
      
      return () => clearTimeout(scrollTimeout);
    }
  }, [chatHistory, currentUser]);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const handleVoiceEmotionDetected = (emotion) => {
    if (!useFaceRecognition) {  // Only update if face recognition is off
      const detailedEmotionObj = {
        primary: emotion.primary,
        variant: 'detected',
        intensity: emotion.intensity * 100,
        confidence: emotion.confidence * 100
      };
      
      setDetailedEmotion(detailedEmotionObj);
      setCurrentEmotion(emotion.primary);
      
      // Update the most recent user message with the new emotion
      setChatHistory(prevHistory => {
        const updatedHistory = [...prevHistory];
        
        // Find the last user message index
        let lastUserMessageIndex = -1;
        for (let i = updatedHistory.length - 1; i >= 0; i--) {
          if (updatedHistory[i].role === 'user') {
            lastUserMessageIndex = i;
            break;
          }
        }
        
        if (lastUserMessageIndex !== -1) {
          updatedHistory[lastUserMessageIndex] = {
            ...updatedHistory[lastUserMessageIndex],
            emotion: emotion.primary,
            detailedEmotion: detailedEmotionObj
          };
        }
        
        return updatedHistory;
      });
    }
  };

  const handleVoiceTranscript = (transcript) => {
    if (transcript && transcript.trim().length > 0) {
      setVoiceTranscript(transcript);
      
      // If the transcript contains a clear indication of sending a message
      if (transcript.toLowerCase().includes('send message') || 
          transcript.toLowerCase().includes('send this') ||
          transcript.toLowerCase().includes('submit')) {
        
        // Clean up the transcript by removing the send command
        const cleanTranscript = transcript
          .replace(/send message|send this|submit/gi, '')
          .trim();
        
        if (cleanTranscript.length > 0) {
          // Create a message object
          const message = { role: 'user', text: cleanTranscript };
          
          // Generate bot response
          generateBotResponse([...chatHistory, message]);
        }
      }
    }
  };

  return (
    <div className="app-container">
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/" element={
          <>
            <div className={showChatbot ? "auth-buttons-hidden" : ""}>
              <TopRightAuthButtons />
            </div>
            {showChatbot ? (
              <div className="hero">
                <div className={`container ${showChatbot ? "show-chatbot" : ""}`}>
                  <button onClick={() => setShowChatbot((prev) => !prev)} id="chatbot-toggler">
                    <span className="chatbot-toggler-icon comment-icon material-symbols-outlined">
                      mode_comment
                    </span>
                    <span className="chatbot-toggler-icon close-icon material-symbols-outlined">
                      close
                    </span>
                  </button>

                  <div className="chatbot-popup">
                    <div className="chat-header">
                      <div className="header-info">
                        <ChatbotIcon />
                        <h2 className="logo-text">MoodFlow</h2>
                      </div>
                      <div>
                        <button
                          onClick={toggleDarkMode}
                          className="material-symbols-outlined"
                          title="Toggle Dark Mode"
                        >
                          {darkMode ? "light_mode" : "dark_mode"}
                        </button>
                        <button
                          onClick={() => setUseFaceRecognition(!useFaceRecognition)}
                          className={`material-symbols-outlined ${useFaceRecognition ? 'active' : ''}`}
                          title={useFaceRecognition ? "Disable Face Recognition" : "Enable Face Recognition"}
                        >
                          face
                        </button>
                        <button onClick={clearChatHistory} className="material-symbols-outlined" title="Clear History">
                          delete
                        </button>
                        <button onClick={() => setShowChatbot((prev) => !prev)} className="material-symbols-outlined">
                          keyboard_arrow_down
                        </button>
                      </div>
                    </div>

                    <div ref={chatBodyRef} className="chat-body">
                      <ChatMessage 
                        chat={{
                          role: "model",
                          text: initialGreeting.text,
                          emotion: currentEmotion || "happy",
                          detailedEmotion: detailedEmotion || {
                            primary: "happy",
                            variant: initialGreeting.variant,
                            intensity: 70,
                            confidence: 90
                          }
                        }}
                        key="greeting"
                      />

                      {chatHistory.map((chat, index) => (
                        <ChatMessage 
                          key={index} 
                          chat={{
                            ...chat,
                            emotion: chat.role === 'user' ? currentEmotion || chat.emotion : chat.emotion,
                            detailedEmotion: chat.role === 'user' ? detailedEmotion || chat.detailedEmotion : chat.detailedEmotion
                          }}
                        />
                      ))}
                    </div>

                    {showAnalytics && (
                      <>
                        <EmotionAnalytics chatHistory={chatHistory} />
                        <AdvancedEmotionDetector
                          textContent={chatHistory[chatHistory.length - 1]?.text}
                          faceEmotion={currentEmotion}
                          onEmotionDetected={handleEmotionDetected}
                        />
                      </>
                    )}

                    <div className="chat-footer">
                      <ChatForm 
                        chatHistory={chatHistory} 
                        generateBotResponse={generateBotResponse}
                        voiceTranscript={voiceTranscript}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="hero">
                <div className={`container ${showChatbot ? "show-chatbot" : ""}`}>
                  <button onClick={() => setShowChatbot((prev) => !prev)} id="chatbot-toggler">
                    <span className="chatbot-toggler-icon comment-icon material-symbols-outlined">
                      mode_comment
                    </span>
                    <span className="chatbot-toggler-icon close-icon material-symbols-outlined">
                      close
                    </span>
                  </button>

                  {/* Add mobile-specific text elements */}
                  <div className="mobile-text" style={{ display: 'none' }}>
                    <h1>MOODFLOW</h1>
                    <h2>ENHANCING EMOTION</h2>
                    <h2>WITH AI</h2>
                    <h3>A MULTIMODAL APPROACH</h3>
                    <p>We've trained an AI model that recognizes emotions and responds with empathy.</p>
                  </div>

                  <div className="chatbot-popup">
                    <div className="chat-header">
                      <div className="header-info">
                        <ChatbotIcon />
                        <h2 className="logo-text">MoodFlow</h2>
                      </div>
                      <div>
                        <button
                          onClick={toggleDarkMode}
                          className="material-symbols-outlined"
                          title="Toggle Dark Mode"
                        >
                          {darkMode ? "light_mode" : "dark_mode"}
                        </button>
                        <button
                          onClick={() => setUseFaceRecognition(!useFaceRecognition)}
                          className={`material-symbols-outlined ${useFaceRecognition ? 'active' : ''}`}
                          title={useFaceRecognition ? "Disable Face Recognition" : "Enable Face Recognition"}
                        >
                          face
                        </button>
                        <button onClick={clearChatHistory} className="material-symbols-outlined" title="Clear History">
                          delete
                        </button>
                        <button onClick={() => setShowChatbot((prev) => !prev)} className="material-symbols-outlined">
                          keyboard_arrow_down
                        </button>
                      </div>
                    </div>

                    <div ref={chatBodyRef} className="chat-body">
                      <ChatMessage 
                        chat={{
                          role: "model",
                          text: initialGreeting.text,
                          emotion: currentEmotion || "happy",
                          detailedEmotion: detailedEmotion || {
                            primary: "happy",
                            variant: initialGreeting.variant,
                            intensity: 70,
                            confidence: 90
                          }
                        }}
                        key="greeting"
                      />

                      {chatHistory.map((chat, index) => (
                        <ChatMessage 
                          key={index} 
                          chat={{
                            ...chat,
                            emotion: chat.role === 'user' ? currentEmotion || chat.emotion : chat.emotion,
                            detailedEmotion: chat.role === 'user' ? detailedEmotion || chat.detailedEmotion : chat.detailedEmotion
                          }}
                        />
                      ))}
                    </div>

                    {showAnalytics && (
                      <>
                        <EmotionAnalytics chatHistory={chatHistory} />
                        <AdvancedEmotionDetector
                          textContent={chatHistory[chatHistory.length - 1]?.text}
                          faceEmotion={currentEmotion}
                          onEmotionDetected={handleEmotionDetected}
                        />
                      </>
                    )}

                    <div className="chat-footer">
                      <ChatForm 
                        chatHistory={chatHistory} 
                        generateBotResponse={generateBotResponse}
                        voiceTranscript={voiceTranscript}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Move FaceRecognition outside the chatbot */}
            {useFaceRecognition && (
              <div className="face-recognition-container">
                <FaceRecognition onEmotionDetected={handleEmotionDetected} />
              </div>
            )}

            {/* Add VoiceRecognition component */}
            {useVoiceRecognition && (
              <VoiceRecognition
                onVoiceEmotionDetected={handleVoiceEmotionDetected}
                onTranscriptUpdate={handleVoiceTranscript}
              />
            )}
          </>
        } />
      </Routes>
    </div>
  );
};

export default App;