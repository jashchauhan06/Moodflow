# Browser-Based Password Reset System

This application uses a browser-based password reset system that leverages the browser's localStorage to manage user accounts and password reset tokens.

## How It Works

1. **User Registration**:
   - When a user signs up, their account information (including a securely hashed password) is stored in the browser's localStorage.
   - The user's password is hashed using bcrypt for security.

2. **Password Reset Process**:
   - When a user requests a password reset, the system:
     - Verifies the email exists in the system
     - Generates a unique reset token using UUID
     - Stores the token in localStorage with a 1-hour expiration
     - Displays the token to the user (in a real application, this would be sent via email)

3. **Reset Token Validation**:
   - When a user clicks on a reset link, the system validates the token by:
     - Checking if the token exists
     - Verifying the token hasn't expired
     - If valid, allowing the user to set a new password

4. **Setting a New Password**:
   - The new password is hashed using bcrypt
   - The user's record is updated in localStorage
   - The used token is invalidated to prevent reuse

## Demo Features

Since this is a demo application running entirely in the browser:

- Reset tokens are displayed directly to the user after requesting a password reset
- In a production application, you would integrate with an email service to send these tokens securely

## Security Considerations

Even though this is a browser-based demo:

- Passwords are securely hashed using bcrypt
- Reset tokens expire after 1 hour
- Tokens are single-use and invalidated after password reset
- All sensitive operations use async/await for proper handling

## Testing the Password Reset

1. Create an account using the signup form
2. Go to the "Forgot Password" page
3. Enter your email address
4. You'll see a message with your reset token (copy this token)
5. Navigate to `/reset-password/YOUR-TOKEN` (replace YOUR-TOKEN with the actual token)
6. Enter and confirm your new password
7. You should now be able to log in with your new password 