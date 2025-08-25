import React from 'react';
import Button from './Button';

const SignupButton = ({ onSignup }) => {
  return (
    <Button 
      onClick={onSignup} 
      label="Sign Up" 
      type="submit" 
    />
  );
};

export default SignupButton; 