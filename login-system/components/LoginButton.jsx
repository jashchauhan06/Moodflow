import React from 'react';
import Button from './Button';

const LoginButton = ({ onLogin }) => {
  return (
    <Button 
      onClick={onLogin} 
      label="Login" 
      type="submit" 
    />
  );
};

export default LoginButton; 