import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter as Router } from 'react-router-dom'
import { AuthProvider } from '../login-system/hooks/useAuth.jsx'
import { GoogleOAuthProvider } from '@react-oauth/google'
import './index.css'
import App from './App.jsx'

// Future flags to eliminate React Router v7 warnings
// v7_startTransition: Enables automatic transition wrapping for better performance
// v7_relativeSplatPath: Enables new relative path resolution behavior

// Replace with your Google Client ID
// You can get this from the Google Cloud Console: https://console.cloud.google.com/
// Create a new project, enable the Google Sign-In API, and create OAuth credentials
const googleClientId = "710208391773-j6eriur97leuoc5hd65r6p0boihrjs1f.apps.googleusercontent.com";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={googleClientId}>
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </Router>
    </GoogleOAuthProvider>
  </StrictMode>,
)
