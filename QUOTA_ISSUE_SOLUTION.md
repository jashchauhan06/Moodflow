# Resolving Gemini API Quota Issues in MoodFlow

## Current Issue
You're experiencing a "429 Too Many Requests" error and quota limit exceeded message from Google's Gemini API. This happens when you exceed your current API usage limits.

## Solutions Implemented

### 1. Enhanced Fallback System
Your `App.jsx` now includes intelligent fallback responses that work even when the API is unavailable:
- **Emotion-aware responses**: Provides contextual support based on detected emotions
- **Smart fallbacks**: Handles common user inputs (hello, help, thank you, etc.)
- **Graceful degradation**: Continues to function with local responses when API fails

### 2. Backend Proxy (Recommended)
Created a backend proxy to better manage API calls and avoid quota issues:
- **Rate limiting**: Better control over API usage
- **Error handling**: Graceful fallback when quota is exceeded
- **Security**: API keys stored securely on backend

### 3. Configuration Management
Added configuration files to easily switch between different API endpoints and modes.

## How to Use the Solutions

### Option 1: Use Local Fallback (Immediate Fix)
1. Set `VITE_FALLBACK_MODE=true` in your `.env` file
2. Restart your development server
3. The app will use local responses instead of calling the API

### Option 2: Use Backend Proxy (Recommended)
1. **Start the backend server:**
   ```bash
   cd backend
   npm install
   cp env.example .env
   # Edit .env and add your GEMINI_API_KEY
   npm start
   ```

2. **Update your frontend .env:**
   ```env
   VITE_API_URL=http://localhost:5000/api/gemini/chat
   VITE_FALLBACK_MODE=false
   ```

3. **Restart your frontend development server**

### Option 3: Fix Quota Issues
1. **Check your Google AI Studio quota:**
   - Visit: https://aistudio.google.com/app/apikey
   - Check your current usage and limits
   - Upgrade your plan if needed

2. **Implement rate limiting:**
   - Add delays between API calls
   - Cache responses when possible
   - Use the backend proxy for better control

## File Changes Made

### Frontend (`src/App.jsx`)
- Added try-catch around API calls
- Implemented intelligent fallback responses
- Enhanced emotion-based response logic
- Added contextual fallback for common user inputs

### Backend (`backend/routes/gemini.js`)
- New Gemini API proxy route
- Better error handling for quota limits
- Rate limiting support
- Fallback response system

### Configuration (`src/config/api.js`)
- Centralized API configuration
- Easy switching between endpoints
- Fallback mode management

## Testing the Fallback System

1. **Test with API disabled:**
   - Set `VITE_FALLBACK_MODE=true`
   - Send messages in the chat
   - Verify you get intelligent responses

2. **Test with backend proxy:**
   - Start backend server
   - Update frontend .env to use backend
   - Test API functionality

3. **Test quota handling:**
   - Send multiple rapid messages
   - Verify fallback responses when quota is hit

## Best Practices Going Forward

1. **Monitor API usage** in Google AI Studio
2. **Use the backend proxy** for production deployments
3. **Implement proper rate limiting** to avoid quota issues
4. **Cache responses** when possible to reduce API calls
5. **Set up alerts** for when you approach quota limits

## Troubleshooting

### If fallback responses aren't working:
- Check browser console for errors
- Verify `VITE_FALLBACK_MODE` is set correctly
- Restart the development server

### If backend proxy isn't working:
- Ensure backend server is running on port 5000
- Check that `.env` file has `GEMINI_API_KEY`
- Verify CORS settings in backend

### If you still get quota errors:
- Check your Google AI Studio dashboard
- Consider upgrading your plan
- Implement more aggressive rate limiting

## Next Steps

1. **Immediate**: Test the fallback system by setting `VITE_FALLBACK_MODE=true`
2. **Short-term**: Set up the backend proxy for better API management
3. **Long-term**: Monitor usage and implement proper rate limiting

The fallback system ensures your MoodFlow app continues to provide valuable emotional support even when external APIs are unavailable or quota-limited.


