import React, { createContext, useContext, useState, useEffect } from 'react';
import { createUser, verifyUser, getAllUsers } from '../utils/fileStorage.js';

// Create auth context
const AuthContext = createContext();

// Auth provider component
export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load users and check for persisted login state on initial render
  useEffect(() => {
    try {
      // Load users
      const loadedUsers = getAllUsers();
      setUsers(loadedUsers);
      
      // Check if there's a saved user in localStorage
      const savedUser = localStorage.getItem('currentUser');
      if (savedUser) {
        setCurrentUser(JSON.parse(savedUser));
      }
    } catch (error) {
      console.error("Error loading users:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Signup function - creates a new user file
  const signup = async (userData) => {
    try {
      // Check if email already exists
      const existingUser = users.find(user => user.email === userData.email);
      if (existingUser) {
        throw new Error("Email already in use");
      }

      // Create new user and save to file
      const newUser = await createUser(userData);
      
      // Update users list
      setUsers(prevUsers => [...prevUsers, newUser]);
      
      // Set current user and persist to localStorage
      setCurrentUser(newUser);
      localStorage.setItem('currentUser', JSON.stringify(newUser));
      
      return newUser;
    } catch (error) {
      console.error("Signup error:", error);
      throw error;
    }
  };

  // Login function - verifies against stored user files
  const login = async (email, password) => {
    try {
      // Verify credentials
      const user = await verifyUser(email, password);
      
      if (!user) {
        throw new Error("Invalid email or password");
      }
      
      // Set current user and persist to localStorage
      setCurrentUser(user);
      localStorage.setItem('currentUser', JSON.stringify(user));
      return user;
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  };

  // Logout function
  const logout = async () => {
    setCurrentUser(null);
    // Remove from localStorage when logging out
    localStorage.removeItem('currentUser');
    // Dispatch a custom event to notify other components of logout
    window.dispatchEvent(new CustomEvent('user-logout'));
  };

  // Google login function - Now using real Google OAuth
  const googleLogin = async (accessToken) => {
    try {
      if (!accessToken) {
        throw new Error("No access token provided");
      }
      
      // Fetch user profile information from Google
      const response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      
      if (!response.ok) {
        throw new Error("Failed to fetch user data from Google");
      }
      
      const userData = await response.json();
      console.log("Google user data:", userData);
      
      // Format the user data
      const googleUser = {
        id: `google_${userData.sub}`,
        firstName: userData.given_name || userData.name?.split(' ')[0] || 'User',
        lastName: userData.family_name || (userData.name?.split(' ').length > 1 ? userData.name.split(' ').slice(1).join(' ') : ''),
        email: userData.email,
        profilePicture: userData.picture || null, 
        name: userData.name || `${userData.given_name} ${userData.family_name}`,
        authProvider: 'google',
        createdAt: new Date().toISOString()
      };
      
      // Update users list if this is a new user
      const existingUser = users.find(user => user.email === googleUser.email);
      if (!existingUser) {
        setUsers(prevUsers => [...prevUsers, googleUser]);
      }
      
      // Set current user and persist to localStorage
      setCurrentUser(googleUser);
      localStorage.setItem('currentUser', JSON.stringify(googleUser));
      
      return googleUser;
    } catch (error) {
      console.error("Google login error:", error);
      throw error;
    }
  };

  const value = {
    currentUser,
    users,
    login,
    signup,
    logout,
    googleLogin,
    loading
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use auth context
export const useAuth = () => {
  return useContext(AuthContext);
}; 