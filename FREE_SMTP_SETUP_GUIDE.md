# Free SMTP Server Setup Guide

This guide shows you how to set up free SMTP servers for your forgot password functionality.

## Option 1: Gmail SMTP (Recommended for Development)

### Setup Steps:

1. **Create a Gmail Account** (if you don't have one)
   - Go to [gmail.com](https://gmail.com)
   - Create a new account

2. **Enable 2-Factor Authentication**
   - Go to Google Account settings
   - Security → 2-Step Verification
   - Follow the setup process

3. **Generate App Password**
   - Go to Google Account settings
   - Security → 2-Step Verification
   - Scroll down to "App passwords"
   - Select "Mail" and your device
   - Copy the generated 16-character password

4. **Update Configuration**
   ```yaml
   spring:
     mail:
       host: smtp.gmail.com
       port: 587
       username: your-email@gmail.com
       password: your-16-char-app-password
   ```

### Gmail Limits:
- 500 emails per day (free account)
- 100 recipients per email
- Perfect for development and small projects

---

## Option 2: Outlook/Hotmail SMTP

### Setup Steps:

1. **Create Outlook Account**
   - Go to [outlook.com](https://outlook.com)
   - Create a new account

2. **Update Configuration**
   ```yaml
   spring:
     mail:
       host: smtp-mail.outlook.com
       port: 587
       username: your-email@outlook.com
       password: your-regular-password
       properties:
         mail:
           smtp:
             auth: true
             starttls:
               enable: true
               required: true
   ```

### Outlook Limits:
- 300 emails per day (free account)
- Good reliability
- No app password required

---

## Option 3: Yahoo SMTP

### Setup Steps:

1. **Create Yahoo Account**
   - Go to [yahoo.com](https://yahoo.com)
   - Create a new account

2. **Generate App Password**
   - Go to Yahoo Account Security
   - Generate app-specific password

3. **Update Configuration**
   ```yaml
   spring:
     mail:
       host: smtp.mail.yahoo.com
       port: 587
       username: your-email@yahoo.com
       password: your-app-password
   ```

---

## Option 4: Mailtrap (Free Tier - Best for Testing)

Mailtrap is specifically designed for testing email functionality.

### Setup Steps:

1. **Sign Up at Mailtrap**
   - Go to [mailtrap.io](https://mailtrap.io)
   - Create free account

2. **Get SMTP Credentials**
   - Go to Email Testing → Inboxes
   - Select your inbox
   - Go to SMTP Settings tab

3. **Update Configuration**
   ```yaml
   spring:
     mail:
       host: sandbox.smtp.mailtrap.io
       port: 2525
       username: your-mailtrap-username
       password: your-mailtrap-password
   ```

### Mailtrap Benefits:
- Emails don't reach real recipients (testing only)
- 100 emails/month free
- Perfect for development
- No spam issues

---

## Option 5: SendGrid (Free Tier)

### Setup Steps:

1. **Sign Up at SendGrid**
   - Go to [sendgrid.com](https://sendgrid.com)
   - Create free account

2. **Create API Key**
   - Go to Settings → API Keys
   - Create new API key

3. **Update Configuration**
   ```yaml
   spring:
     mail:
       host: smtp.sendgrid.net
       port: 587
       username: apikey
       password: your-sendgrid-api-key
   ```

### SendGrid Limits:
- 100 emails/day free
- Professional email service
- Good for production

---

## Recommended Configuration for Development

For development and testing, I recommend using **Mailtrap** or **Gmail**:

### Using Mailtrap (Testing Only):
```yaml
spring:
  mail:
    host: sandbox.smtp.mailtrap.io
    port: 2525
    username: your-mailtrap-username
    password: your-mailtrap-password
    properties:
      mail:
        smtp:
          auth: true
          starttls:
            enable: true
            required: true
```

### Using Gmail (Real Emails):
```yaml
spring:
  mail:
    host: smtp.gmail.com
    port: 587
    username: your-email@gmail.com
    password: your-16-char-app-password
    properties:
      mail:
        smtp:
          auth: true
          starttls:
            enable: true
            required: true
```

## Testing Your Setup

1. **Update your `application.yml`** with the chosen SMTP configuration
2. **Start your auth-service**:
   ```bash
   cd auth-service
   mvn spring-boot:run
   ```
3. **Test the forgot password flow**:
   - Go to `http://localhost:3000/login`
   - Click "Forgot password?"
   - Enter a valid email address
   - Check if the email is sent successfully

## Troubleshooting

### Common Issues:

1. **Authentication Failed**
   - Check username/password
   - For Gmail: Use App Password, not regular password
   - For Yahoo: Use App Password

2. **Connection Timeout**
   - Check firewall settings
   - Verify port numbers (587 for most providers)

3. **SSL/TLS Issues**
   - Ensure `starttls.enable: true`
   - Try port 465 with SSL instead of 587 with STARTTLS

### Debug Configuration:
Add this to your `application.yml` for debugging:
```yaml
logging:
  level:
    org.springframework.mail: DEBUG
```

## Security Best Practices

1. **Never commit passwords to git**
2. **Use environment variables for production**:
   ```yaml
   spring:
     mail:
       username: ${SMTP_USERNAME}
       password: ${SMTP_PASSWORD}
   ```
3. **Use App Passwords instead of main account passwords**
4. **Regularly rotate passwords**

## Production Recommendations

For production, consider:
- **SendGrid** (100 emails/day free)
- **Mailgun** (10,000 emails/month free)
- **Amazon SES** (62,000 emails/month free with AWS)
- **Postmark** (100 emails/month free)

These services offer better deliverability and monitoring than free email providers.

