import React from 'react';
import Button from './Button';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import './TopRightAuthButtons.css'; // We'll create this file next

const TopRightAuthButtons = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogin = () => {
    navigate('/login');
  };

  const handleSignup = () => {
    navigate('/signup');
  };

  const handleLogout = () => {
    logout();
  };

  // Function to display user's name
  const getUserDisplayName = () => {
    if (!currentUser) {
      return 'User';
    }
    
    // Check for firstName from regular login first
    if (currentUser.firstName) {
      return currentUser.firstName;
    }
    
    // For Google login, it might store name differently
    if (currentUser.name) {
      return currentUser.name;
    }
    
    // Fallback to email or default
    return currentUser.email ? currentUser.email.split('@')[0] : 'User';
  };

  return (
    <div className="auth-buttons-container">
      {currentUser ? (
        <>
          <div className="user-info">
            {currentUser.profilePicture && (
              <img 
                src={currentUser.profilePicture} 
                alt="Profile" 
                className="profile-pic"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://ui-avatars.com/api/?name=' + getUserDisplayName() + '&background=8b5cf6&color=fff';
                }}
              />
            )}
            {!currentUser.profilePicture && (
              <div className="avatar-placeholder">
                {getUserDisplayName().charAt(0).toUpperCase()}
              </div>
            )}
            <span className="greeting">Hi, {getUserDisplayName()}</span>
          </div>
          <div className="logout-button-container">
            <Button onClick={handleLogout} label="Logout" />
          </div>
        </>
      ) : (
        <>
          <div className="login-button-container">
            <Button onClick={handleLogin} label="Login" />
          </div>
          <div className="signup-button-container">
            <Button onClick={handleSignup} label="Signup" />
          </div>
        </>
      )}
    </div>
  );
};

export default TopRightAuthButtons;