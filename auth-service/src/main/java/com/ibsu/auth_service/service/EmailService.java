package com.ibsu.auth_service.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

@Service
public class EmailService {
    private static final Logger LOGGER = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Value("${app.frontend.url:http://localhost:3000}")
    private String frontendUrl;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendPasswordResetEmail(String toEmail, String resetToken) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("Password Reset Request / პაროლის აღდგენის მოთხოვნა");
            
            String resetUrl = frontendUrl + "/reset-password?token=" + resetToken;
            
            String htmlBody = createPasswordResetHtmlTemplate(resetUrl);
            helper.setText(htmlBody, true);
            
            mailSender.send(message);
            LOGGER.info("Password reset email sent successfully to: {}", toEmail);
        } catch (MessagingException e) {
            LOGGER.error("Failed to send password reset email to: {}", toEmail, e);
            throw new RuntimeException("Failed to send password reset email", e);
        }
    }

    public void sendEmailVerificationEmail(String toEmail, String verificationToken) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("Verify Your Email Address / ელ.ფოსტის დადასტურება");
            
            String verificationUrl = frontendUrl + "/verify-email?token=" + verificationToken;
            
            String htmlBody = createEmailVerificationHtmlTemplate(verificationUrl);
            helper.setText(htmlBody, true);
            
            mailSender.send(message);
            LOGGER.info("Email verification email sent successfully to: {}", toEmail);
        } catch (MessagingException e) {
            LOGGER.error("Failed to send email verification email to: {}", toEmail, e);
            throw new RuntimeException("Failed to send email verification email", e);
        }
    }

    private String createPasswordResetHtmlTemplate(String resetUrl) {
        return String.format("""
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Password Reset</title>
                <style>
                    body {
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        line-height: 1.6;
                        color: #333;
                        background-color: #f8f9fa;
                        margin: 0;
                        padding: 0;
                    }
                    .container {
                        max-width: 600px;
                        margin: 0 auto;
                        background-color: #ffffff;
                        border-radius: 12px;
                        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                        overflow: hidden;
                    }
                    .header {
                        background: linear-gradient(135deg, #ed8b2a 0%%, #f4a261 70%%, #ad1d4c 100%%);
                        color: white !important;
                        padding: 30px 20px;
                        text-align: center;
                    }
                    .header h1 {
                        margin: 0;
                        font-size: 28px;
                        font-weight: bold;
                    }
                    .content {
                        padding: 40px 30px;
                    }
                    .language-section {
                        margin-bottom: 30px;
                        padding: 20px;
                        background-color: #f8f9fa;
                        border-radius: 8px;
                        border-left: 4px solid #ed8b2a;
                    }
                    .language-title {
                        font-size: 18px;
                        font-weight: bold;
                        color: #ed8b2a;
                        margin-bottom: 15px;
                    }
                    .button {
                        display: inline-block;
                        background: linear-gradient(135deg, #ed8b2a 0%%, #f4a261 70%%, #ad1d4c 100%%);
                        color: white !important;
                        text-decoration: none;
                        padding: 15px 30px;
                        border-radius: 25px;
                        font-weight: bold;
                        margin: 20px 0;
                        transition: transform 0.2s;
                    }
                    .button:hover {
                        transform: translateY(-2px);
                        color: white !important;
                    }
                    .footer {
                        background-color: #f8f9fa;
                        padding: 20px 30px;
                        text-align: center;
                        color: #666;
                        font-size: 14px;
                    }
                    .warning {
                        background-color: #fff3cd;
                        border: 1px solid #ffeaa7;
                        color: #856404;
                        padding: 15px;
                        border-radius: 8px;
                        margin: 20px 0;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>🔐 Password Reset / პაროლის აღდგენა</h1>
                    </div>
                    
                    <div class="content">
                        <!-- English Section -->
                        <div class="language-section">
                            <div class="language-title">🇺🇸 English</div>
                            <p>Hello!</p>
                            <p>You have requested to reset your password for your Angels Museum account. Please click the button below to reset your password:</p>
                            <div style="text-align: center;">
                                <a href="%s" class="button">Reset Password</a>
                            </div>
                            <div class="warning">
                                <strong>⚠️ Important:</strong> This link will expire in 1 hour for security reasons.
                            </div>
                            <p>If you did not request this password reset, please ignore this email. Your account remains secure.</p>
                        </div>
                        
                        <!-- Georgian Section -->
                        <div class="language-section">
                            <div class="language-title">🇬🇪 ქართული</div>
                            <p>გამარჯობა!</p>
                            <p>თქვენ მოითხოვეთ პაროლის აღდგენა თქვენი ანგელოზების მუზეუმის ანგარიშისთვის. გთხოვთ, დააჭიროთ ქვემოთ მოცემულ ღილაკს პაროლის აღდგენისთვის:</p>
                            <div style="text-align: center;">
                                <a href="%s" class="button">პაროლის აღდგენა</a>
                            </div>
                            <div class="warning">
                                <strong>⚠️ გაითვალისწინეთ:</strong> ამ ბმულს ვადა გაუვა 1 საათში უსაფრთხოების მიზნებისთვის.
                            </div>
                            <p>თუ თქვენ არ მოითხოვეთ პაროლის აღდგენა, გთხოვთ, უგულებელყოთ ეს ელ.ფოსტა. თქვენი ანგარიში უსაფრთხო რჩება.</p>
                        </div>
                    </div>
                    
                    <div class="footer">
                        <p><strong>Angels Museum / ანგელოზების მუზეუმი</strong></p>
                        <p>Discover Unique Art / აღმოაჩინე უნიკალური ხელოვნება</p>
                        <p>If you have any questions, please contact us at: blackwhissh@gmail.com</p>
                    </div>
                </div>
            </body>
            </html>
            """, resetUrl, resetUrl);
    }

    private String createEmailVerificationHtmlTemplate(String verificationUrl) {
        return String.format("""
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Email Verification</title>
                <style>
                    body {
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        line-height: 1.6;
                        color: #333;
                        background-color: #f8f9fa;
                        margin: 0;
                        padding: 0;
                    }
                    .container {
                        max-width: 600px;
                        margin: 0 auto;
                        background-color: #ffffff;
                        border-radius: 12px;
                        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                        overflow: hidden;
                    }
                    .header {
                        background: linear-gradient(135deg, #ed8b2a 0%%, #f4a261 70%%, #ad1d4c 100%%);
                        color: white !important;
                        padding: 30px 20px;
                        text-align: center;
                    }
                    .header h1 {
                        margin: 0;
                        font-size: 28px;
                        font-weight: bold;
                    }
                    .content {
                        padding: 40px 30px;
                    }
                    .language-section {
                        margin-bottom: 30px;
                        padding: 20px;
                        background-color: #f8f9fa;
                        border-radius: 8px;
                        border-left: 4px solid #ed8b2a;
                    }
                    .language-title {
                        font-size: 18px;
                        font-weight: bold;
                        color: #ed8b2a;
                        margin-bottom: 15px;
                    }
                    .button {
                        display: inline-block;
                        background: linear-gradient(135deg, #ed8b2a 0%%, #f4a261 70%%, #ad1d4c 100%%);
                        color: white !important;
                        text-decoration: none;
                        padding: 15px 30px;
                        border-radius: 25px;
                        font-weight: bold;
                        margin: 20px 0;
                        transition: transform 0.2s;
                    }
                    .button:hover {
                        transform: translateY(-2px);
                        color: white !important;
                    }
                    .footer {
                        background-color: #f8f9fa;
                        padding: 20px 30px;
                        text-align: center;
                        color: #666;
                        font-size: 14px;
                    }
                    .welcome {
                        background-color: #d4edda;
                        border: 1px solid #c3e6cb;
                        color: #155724;
                        padding: 15px;
                        border-radius: 8px;
                        margin: 20px 0;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>✨ Welcome to Angels! / კეთილი იყოს თქვენი მობრძანება!</h1>
                    </div>
                    
                    <div class="content">
                        <!-- English Section -->
                        <div class="language-section">
                            <div class="language-title">🇺🇸 English</div>
                            <div class="welcome">
                                <strong>🎉 Welcome to Angels Museum!</strong>
                            </div>
                            <p>Thank you for joining our community of art lovers! To complete your registration, please verify your email address by clicking the button below:</p>
                            <div style="text-align: center;">
                                <a href="%s" class="button">Verify Email Address</a>
                            </div>
                            <p><strong>This verification link will expire in 24 hours.</strong></p>
                            <p>If you did not create an account with Angels Museum, please ignore this email.</p>
                        </div>
                        
                        <!-- Georgian Section -->
                        <div class="language-section">
                            <div class="language-title">🇬🇪 ქართული</div>
                            <div class="welcome">
                                <strong>🎉 კეთილი იყოს თქვენი მობრძანება ანგელოზების მუზეუმში!</strong>
                            </div>
                            <p>მადლობას გიხდით, რომ შემოუერთდით ჩვენს ხელოვნების მოყვარულთა საზოგადოებას! რეგისტრაციის დასრულებისთვის, გთხოვთ, დაადასტუროთ თქვენი ელ.ფოსტის მისამართი ქვემოთ მოცემულ ღილაკზე დაჭერით:</p>
                            <div style="text-align: center;">
                                <a href="%s" class="button">ელ.ფოსტის დადასტურება</a>
                            </div>
                            <p><strong>დადასტურების ბმულს ვადა გაუვა 24 საათში.</strong></p>
                            <p>თუ თქვენ არ შექმენით ანგარიში ანგელოზების მუზეუმში, გთხოვთ, უგულებელყოთ ეს ელ.ფოსტა.</p>
                        </div>
                    </div>
                    
                    <div class="footer">
                        <p><strong>Angels Museum / ანგელოზების მუზეუმი</strong></p>
                        <p>Discover Unique Art / აღმოაჩინე უნიკალური ხელოვნება</p>
                        <p>If you have any questions, please contact us at: blackwhissh@gmail.com</p>
                    </div>
                </div>
            </body>
            </html>
            """, verificationUrl, verificationUrl);
    }
}

