import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Button from './Button';
import '../styles/ForgotPassword.css';
import { requestPasswordReset } from '../utils/fileStorage.js';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage('');
    setError('');
    
    try {
      const result = await requestPasswordReset(email);
      if (result) {
        setMessage('Password reset link has been sent to your email. Please check your inbox.');
        // In a real application, an email would be sent here
        
        // For demo purposes, we'll show the reset token (this would normally be sent via email)
        setMessage(prevMessage => `${prevMessage} Demo: Your reset token is: ${result.resetToken}`);
      } else {
        setError('Email not found. Please check your email address.');
      }
    } catch (error) {
      console.error('Password reset error:', error);
      setError(error.message || 'Failed to process password reset');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="forgot-password-container">
      <div className="gradient-border">
        <form onSubmit={handleSubmit} className="forgot-password-form">
          <h2 className="form-title">Forgot Password</h2>
          
          {message && <div className="success-message">{message}</div>}
          {error && <div className="error-message">{error}</div>}
          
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
              disabled={isSubmitting}
            />
          </div>
          
          <div className="button-container">
            <Button 
              type="submit" 
              label={isSubmitting ? "Sending..." : "Reset Password"} 
            />
          </div>
          
          <div className="links-container">
            <Link to="/login" className="return-link">Back to Login</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword; 