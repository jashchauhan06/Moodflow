import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import Button from './Button';
import '../styles/ResetPassword.css';
import { resetPassword, validateResetToken } from '../utils/fileStorage.js';

const ResetPassword = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isTokenValid, setIsTokenValid] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { token } = useParams();

  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        setError('Invalid or missing reset token');
        setIsLoading(false);
        return;
      }

      try {
        const result = await validateResetToken(token);
        if (result) {
          setIsTokenValid(true);
        } else {
          setError('This password reset link is invalid or has expired');
        }
      } catch (error) {
        console.error('Token validation error:', error);
        setError('Failed to validate reset token');
      } finally {
        setIsLoading(false);
      }
    };

    verifyToken();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      setError("Passwords don't match");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    setIsSubmitting(true);
    setError('');
    setMessage('');

    try {
      const result = await resetPassword(token, password);
      if (result) {
        setMessage('Your password has been reset successfully');
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        setError('Failed to reset password. Please try again.');
      }
    } catch (error) {
      console.error('Password reset error:', error);
      setError(error.message || 'Failed to reset password');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="reset-password-container">
        <div className="gradient-border">
          <div className="reset-password-form">
            <h2 className="form-title">Reset Password</h2>
            <p className="loading-message">Verifying your reset link...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isTokenValid) {
    return (
      <div className="reset-password-container">
        <div className="gradient-border">
          <div className="reset-password-form">
            <h2 className="form-title">Reset Password</h2>
            <div className="error-message">{error}</div>
            <div className="links-container">
              <Link to="/forgot-password" className="return-link">Request a new reset link</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="reset-password-container">
      <div className="gradient-border">
        <form onSubmit={handleSubmit} className="reset-password-form">
          <h2 className="form-title">Reset Password</h2>
          
          {message && <div className="success-message">{message}</div>}
          {error && <div className="error-message">{error}</div>}
          
          <div className="form-group">
            <label htmlFor="password" className="form-label">New Password</label>
            <input
              className="form-input"
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter new password"
              disabled={isSubmitting}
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
              placeholder="Confirm new password"
              disabled={isSubmitting}
            />
          </div>
          
          <div className="button-container">
            <Button 
              type="submit" 
              label={isSubmitting ? "Resetting..." : "Set New Password"} 
              disabled={isSubmitting}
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

export default ResetPassword; 