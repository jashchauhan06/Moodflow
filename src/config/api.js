// API Configuration for MoodFlow
export const API_CONFIG = {
  // Primary API endpoint (Gemini API)
  PRIMARY_API: import.meta.env.VITE_API_URL || 'https://generativelanguage.googleapis.com/v1/models/gemini-1.5-pro:generateContent?key=YOUR_API_KEY',
  
  // Fallback API endpoint (Backend proxy)
  FALLBACK_API: 'http://localhost:5000/api/gemini/chat',
  
  // Local fallback mode (when both APIs fail)
  LOCAL_FALLBACK: import.meta.env.VITE_FALLBACK_MODE === 'true',
  
  // API timeout in milliseconds
  TIMEOUT: 10000,
  
  // Retry configuration
  RETRY_ATTEMPTS: 2,
  RETRY_DELAY: 1000,
};

// Helper function to get the appropriate API endpoint
export const getApiEndpoint = (useFallback = false) => {
  if (useFallback) {
    return API_CONFIG.FALLBACK_API;
  }
  return API_CONFIG.PRIMARY_API;
};

// Helper function to check if we should use local fallback
export const shouldUseLocalFallback = () => {
  return API_CONFIG.LOCAL_FALLBACK;
};
