import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { useGoogleLogin } from '@react-oauth/google';
import Button from './Button';
import '../styles/Signup.css';

const Signup = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const navigate = useNavigate();
  const { signup, googleLogin } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      return setError("Passwords don't match");
    }

    try {
      const userData = {
        firstName,
        lastName,
        username,
        dateOfBirth,
        email,
        password
      };
      
      await signup(userData);
      navigate('/');
    } catch (error) {
      console.error("Signup error:", error);
      setError(error.message || 'Failed to create account');
    }
  };

  const handleGoogleSignupSuccess = async (tokenResponse) => {
    try {
      setIsGoogleLoading(true);
      // Pass the access token to your backend or handle it as needed
      console.log('Google OAuth access token:', tokenResponse.access_token);
      
      // Call your custom googleLogin function with the token
      await googleLogin(tokenResponse.access_token);
      navigate('/');
    } catch (error) {
      setError(error.message || 'Failed to sign up with Google');
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const googleSignupHandler = useGoogleLogin({
    onSuccess: handleGoogleSignupSuccess,
    onError: (error) => {
      console.error('Google Signup Error:', error);
      setError('Google signup failed. Please try again.');
    },
    flow: 'implicit', // Use implicit flow for frontend-only apps
    scope: 'email profile', // Request access to email and profile information
    prompt: 'select_account' // Always show account selection
  });

  return (
    <div className="signup-container">
      <div className="gradient-border">
        <form onSubmit={handleSubmit} className="signup-form">
          <h2 className="form-title">Sign Up</h2>
          {error && <div className="error-message">{error}</div>}
          
          <div className="name-row">
            <div className="form-group half-width">
              <label htmlFor="firstName" className="form-label">First Name</label>
              <input
                className="form-input"
                type="text"
                id="firstName"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                placeholder="First Name"
              />
            </div>

            <div className="form-group half-width">
              <label htmlFor="lastName" className="form-label">Last Name</label>
              <input
                className="form-input"
                type="text"
                id="lastName"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
                placeholder="Last Name"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="username" className="form-label">Username</label>
            <input
              className="form-input"
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              placeholder="Choose a username"
            />
          </div>

          <div className="form-group">
            <label htmlFor="dateOfBirth" className="form-label">Date of Birth</label>
            <input
              className="form-input"
              type="date"
              id="dateOfBirth"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              required
              placeholder="dd-mm-yyyy"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="email" className="form-label">Email</label>
            <input
              className="form-input"
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="Enter your email"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password" className="form-label">Password</label>
            <input
              className="form-input"
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter your password"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="confirm-password" className="form-label">Confirm Password</label>
            <input
              className="form-input"
              type="password"
              id="confirm-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              placeholder="Confirm your password"
            />
          </div>
          
          <div className="button-container">
            <Button type="submit" label="Sign Up" />
          </div>
          
          <div className="divider">OR</div>
          
          <div className="social-login">
            <button 
              type="button" 
              className="google-btn" 
              onClick={() => googleSignupHandler()}
              disabled={isGoogleLoading}
            >
              {isGoogleLoading ? (
                'Loading...'
              ) : (
                <>
                  <svg className="google-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
                    <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
                    <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
                    <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
                    <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
                  </svg>
                  Sign up with Google
                </>
              )}
            </button>
          </div>
          
          <div className="links-container">
            <p className="login-link">
              Already have an account? <Link to="/login">Log in</Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Signup; 