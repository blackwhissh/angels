# Forgot Password Functionality Setup Guide

This guide explains how to set up and test the forgot password functionality with your own SMTP server.

## Backend Implementation

### New Components Added

1. **PasswordResetToken Entity** (`auth-service/src/main/java/com/ibsu/auth_service/model/PasswordResetToken.java`)
   - Stores password reset tokens with expiration
   - Links to user accounts
   - Tracks token usage

2. **PasswordResetTokenRepository** (`auth-service/src/main/java/com/ibsu/auth_service/repository/PasswordResetTokenRepository.java`)
   - Database operations for reset tokens

3. **EmailService** (`auth-service/src/main/java/com/ibsu/auth_service/service/EmailService.java`)
   - Handles sending password reset emails
   - Configurable SMTP settings

4. **PasswordResetService** (`auth-service/src/main/java/com/ibsu/auth_service/service/PasswordResetService.java`)
   - Core business logic for password reset flow
   - Token generation and validation
   - Password update functionality

5. **New API Endpoints** (added to `AuthController.java`):
   - `POST /api/auth/forgot-password` - Request password reset
   - `POST /api/auth/reset-password` - Reset password with token
   - `GET /api/auth/validate-reset-token` - Validate reset token

### Dependencies Added

- `spring-boot-starter-mail` for email functionality

## Frontend Implementation

### New Pages

1. **ForgotPasswordPage** (`frontend/src/pages/ForgotPasswordPage.jsx`)
   - Email input form for password reset request
   - Success/error messaging

2. **ResetPasswordPage** (`frontend/src/pages/ResetPasswordPage.jsx`)
   - New password form with validation
   - Token validation and error handling

### API Functions

Added to `frontend/src/services/authApi.jsx`:
- `forgotPassword(email)`
- `resetPassword(token, newPassword, confirmPassword)`
- `validateResetToken(token)`

### Routing

New routes added to `frontend/src/App.jsx`:
- `/forgot-password` - Forgot password form
- `/reset-password` - Reset password form

### Translations

Added translations for both English and Georgian:
- Forgot password form labels and messages
- Reset password form labels and messages
- Error and success messages

## SMTP Server Configuration

### Application Configuration

Update `auth-service/src/main/resources/application.yml`:

```yaml
spring:
  mail:
    host: your-smtp-host          # Your SMTP server host
    port: your-smtp-port          # Your SMTP server port (usually 587 or 465)
    username: your-smtp-username  # Your SMTP username
    password: your-smtp-password  # Your SMTP password
    properties:
      mail:
        smtp:
          auth: true
          starttls:
            enable: true
            required: true

app:
  frontend:
    url: http://localhost:3000   # Your frontend URL
```

### Common SMTP Configurations

#### Gmail SMTP
```yaml
spring:
  mail:
    host: smtp.gmail.com
    port: 587
    username: your-email@gmail.com
    password: your-app-password  # Use App Password, not regular password
```

#### Outlook/Hotmail SMTP
```yaml
spring:
  mail:
    host: smtp-mail.outlook.com
    port: 587
    username: your-email@outlook.com
    password: your-password
```

#### Custom SMTP Server
```yaml
spring:
  mail:
    host: your-smtp-server.com
    port: 587  # or 465 for SSL
    username: your-username
    password: your-password
    properties:
      mail:
        smtp:
          auth: true
          starttls:
            enable: true
            required: true
          ssl:
            trust: your-smtp-server.com  # if using self-signed certificates
```

## Testing the Forgot Password Flow

### 1. Start the Services

```bash
# Start your database (PostgreSQL)
# Start your SMTP server
# Start the auth-service
cd auth-service
mvn spring-boot:run

# Start the frontend
cd frontend
npm start
```

### 2. Test the Flow

1. **Navigate to Login Page**
   - Go to `http://localhost:3000/login`
   - Click "Forgot password?" link

2. **Request Password Reset**
   - Enter a valid email address
   - Click "Send Reset Email"
   - Check your email for the reset link

3. **Reset Password**
   - Click the reset link in the email
   - You should be redirected to `http://localhost:3000/reset-password?token=...`
   - Enter new password and confirm
   - Click "Reset Password"

4. **Test Login**
   - Go back to login page
   - Try logging in with new password

### 3. Error Scenarios to Test

1. **Invalid Email**
   - Try with non-existent email
   - Should show appropriate error message

2. **Expired Token**
   - Wait for token to expire (1 hour)
   - Try using expired token
   - Should show "Invalid or expired reset link"

3. **Used Token**
   - Use a token that was already used
   - Should show error message

4. **Password Mismatch**
   - Enter different passwords in reset form
   - Should show "Passwords do not match"

## Security Features

1. **Token Expiration**: Reset tokens expire after 1 hour
2. **Single Use**: Each token can only be used once
3. **Secure Generation**: Tokens are generated using UUID
4. **Email Validation**: Only valid email addresses can request resets
5. **Password Validation**: New passwords must match confirmation

## Database Schema

The system automatically creates the `password_reset_tokens` table with the following structure:

```sql
CREATE TABLE password_reset_tokens (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    token VARCHAR(255) NOT NULL UNIQUE,
    user_id BIGINT NOT NULL,
    expiry_date TIMESTAMP NOT NULL,
    used BOOLEAN NOT NULL DEFAULT FALSE,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
```

## Troubleshooting

### Email Not Sending
1. Check SMTP configuration in `application.yml`
2. Verify SMTP server credentials
3. Check firewall settings
4. Ensure SMTP server is running

### Token Validation Errors
1. Check if token exists in database
2. Verify token expiration time
3. Ensure token hasn't been used

### Frontend Issues
1. Check browser console for JavaScript errors
2. Verify API endpoints are accessible
3. Check network requests in browser dev tools

## Customization

### Email Template
To customize the email template, modify the `sendPasswordResetEmail` method in `EmailService.java`.

### Token Expiration
To change token expiration time, modify the `plusHours(1)` call in `PasswordResetService.java`.

### Frontend Styling
The frontend pages use Tailwind CSS classes that match your existing design system.

## Production Considerations

1. **SMTP Security**: Use secure SMTP connections (TLS/SSL)
2. **Rate Limiting**: Consider implementing rate limiting for password reset requests
3. **Email Templates**: Use HTML email templates for better presentation
4. **Logging**: Add proper logging for security monitoring
5. **Monitoring**: Monitor failed password reset attempts

## Support

If you encounter any issues:
1. Check the application logs
2. Verify all configuration settings
3. Test SMTP connectivity independently
4. Ensure all dependencies are properly installed






