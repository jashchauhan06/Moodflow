import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';

// Storage keys
const USERS_STORAGE_KEY = 'moodflow_users';
const RESET_TOKENS_KEY = 'moodflow_reset_tokens';

// Get all users from localStorage
export const getAllUsers = () => {
  try {
    const usersJson = localStorage.getItem(USERS_STORAGE_KEY);
    if (!usersJson) return [];
    
    const users = JSON.parse(usersJson);
    // Return users without passwords
    return users.map(user => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });
  } catch (error) {
    console.error('Error reading users:', error);
    return [];
  }
};

// Save all users to localStorage
const saveUsers = (users) => {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
};

// Create a new user
export const createUser = async (userData) => {
  try {
    // Get existing users
    const usersJson = localStorage.getItem(USERS_STORAGE_KEY);
    const users = usersJson ? JSON.parse(usersJson) : [];
    
    // Check if email already exists
    const existingUser = users.find(user => user.email === userData.email);
    if (existingUser) {
      throw new Error('Email already in use');
    }
    
    // Generate a unique user ID
    const userId = uuidv4();
    
    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(userData.password, salt);
    
    // Create user object with hashed password
    const userToSave = {
      id: userId,
      firstName: userData.firstName,
      lastName: userData.lastName,
      username: userData.username,
      email: userData.email,
      dateOfBirth: userData.dateOfBirth,
      password: hashedPassword,
      createdAt: new Date().toISOString()
    };
    
    // Add to users array and save
    users.push(userToSave);
    saveUsers(users);
    
    // Return user without password
    const { password, ...userWithoutPassword } = userToSave;
    return userWithoutPassword;
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
};

// Find user by email
export const findUserByEmail = (email) => {
  try {
    const users = getAllUsers();
    return users.find(user => user.email === email);
  } catch (error) {
    console.error('Error finding user by email:', error);
    return null;
  }
};

// Verify password
export const verifyUser = async (email, password) => {
  try {
    // Get all users with passwords
    const usersJson = localStorage.getItem(USERS_STORAGE_KEY);
    const users = usersJson ? JSON.parse(usersJson) : [];
    
    // Find user with matching email
    const user = users.find(user => user.email === email);
    
    if (!user) {
      return null; // User not found
    }
    
    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (isPasswordValid) {
      // Return user without password
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    }
    
    return null; // Password didn't match
  } catch (error) {
    console.error('Error verifying user:', error);
    return null;
  }
};

// Export user data (admin function)
export const exportUserData = (userId) => {
  try {
    const usersJson = localStorage.getItem(USERS_STORAGE_KEY);
    if (!usersJson) return null;
    
    const users = JSON.parse(usersJson);
    
    // If userId is provided, export specific user
    if (userId) {
      const user = users.find(user => user.id === userId);
      if (!user) return null;
      
      // Return user without password
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    }
    
    // Otherwise export all users without passwords
    return users.map(user => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });
  } catch (error) {
    console.error('Error exporting user data:', error);
    return null;
  }
};

// Delete user (admin function)
export const deleteUser = (userId) => {
  try {
    const usersJson = localStorage.getItem(USERS_STORAGE_KEY);
    if (!usersJson) return false;
    
    const users = JSON.parse(usersJson);
    const updatedUsers = users.filter(user => user.id !== userId);
    
    // If no user was removed, return false
    if (users.length === updatedUsers.length) {
      return false;
    }
    
    // Save updated users
    saveUsers(updatedUsers);
    return true;
  } catch (error) {
    console.error('Error deleting user:', error);
    return false;
  }
};

// ===== Password Reset Functions =====

// Request password reset - generates a token and stores it
export const requestPasswordReset = async (email) => {
  try {
    // Get users with passwords
    const usersJson = localStorage.getItem(USERS_STORAGE_KEY);
    if (!usersJson) return null;
    
    const users = JSON.parse(usersJson);
    const user = users.find(user => user.email === email);
    
    if (!user) {
      return null; // User not found
    }
    
    // Generate a reset token
    const resetToken = uuidv4();
    const expiry = Date.now() + 3600000; // 1 hour from now
    
    // Store token in localStorage
    const tokensJson = localStorage.getItem(RESET_TOKENS_KEY);
    const tokens = tokensJson ? JSON.parse(tokensJson) : [];
    
    // Remove any existing tokens for this user
    const updatedTokens = tokens.filter(token => token.userId !== user.id);
    
    // Add new token
    updatedTokens.push({
      userId: user.id,
      token: resetToken,
      expiry
    });
    
    // Save tokens
    localStorage.setItem(RESET_TOKENS_KEY, JSON.stringify(updatedTokens));
    
    // Return success with token for demo purposes
    return {
      success: true,
      resetToken // In a real app, this would be sent via email
    };
  } catch (error) {
    console.error('Error requesting password reset:', error);
    throw error;
  }
};

// Validate a reset token
export const validateResetToken = (token) => {
  try {
    const tokensJson = localStorage.getItem(RESET_TOKENS_KEY);
    if (!tokensJson) return false;
    
    const tokens = JSON.parse(tokensJson);
    const resetRequest = tokens.find(item => item.token === token);
    
    if (!resetRequest) {
      return false; // Token not found
    }
    
    if (resetRequest.expiry < Date.now()) {
      // Token has expired, remove it
      const updatedTokens = tokens.filter(item => item.token !== token);
      localStorage.setItem(RESET_TOKENS_KEY, JSON.stringify(updatedTokens));
      return false;
    }
    
    return true; // Token is valid
  } catch (error) {
    console.error('Error validating reset token:', error);
    return false;
  }
};

// Reset password with a valid token
export const resetPassword = async (token, newPassword) => {
  try {
    // Get tokens
    const tokensJson = localStorage.getItem(RESET_TOKENS_KEY);
    if (!tokensJson) return false;
    
    const tokens = JSON.parse(tokensJson);
    const resetRequest = tokens.find(item => item.token === token);
    
    if (!resetRequest || resetRequest.expiry < Date.now()) {
      return false; // Invalid or expired token
    }
    
    // Get users
    const usersJson = localStorage.getItem(USERS_STORAGE_KEY);
    if (!usersJson) return false;
    
    const users = JSON.parse(usersJson);
    const userIndex = users.findIndex(user => user.id === resetRequest.userId);
    
    if (userIndex === -1) {
      return false; // User not found
    }
    
    // Hash the new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    
    // Update user's password
    users[userIndex].password = hashedPassword;
    saveUsers(users);
    
    // Remove the used token
    const updatedTokens = tokens.filter(item => item.token !== token);
    localStorage.setItem(RESET_TOKENS_KEY, JSON.stringify(updatedTokens));
    
    return true;
  } catch (error) {
    console.error('Error resetting password:', error);
    return false;
  }
}; 