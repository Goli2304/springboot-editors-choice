package com.editorschoice.backend.service;

import com.editorschoice.backend.entity.ContactMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired(required = false)
    private JavaMailSender mailSender;

    public void sendContactEmail(ContactMessage message) {
        if (mailSender == null) {
            System.err.println("WARNING: JavaMailSender is not configured. Email will not be sent physically.");
            System.out.println("Mock Email Dispatch: " + message.getSubject() + " from " + message.getEmail());
            return;
        }

        try {
            SimpleMailMessage mailMessage = new SimpleMailMessage();
            mailMessage.setTo("parthvora2307@gmail.com");
            mailMessage.setSubject("New " + message.getCategory() + " from " + message.getName() + " - " + message.getSubject());
            
            String content = "You have received a new contact message via Editor's Choice.\n\n"
                    + "Category: " + message.getCategory() + "\n"
                    + "Sender Name: " + message.getName() + "\n"
                    + "Sender Email: " + message.getEmail() + "\n"
                    + "Sender Role: " + (message.getUserRole() != null ? message.getUserRole() : "Guest") + "\n\n"
                    + "Message Details:\n"
                    + message.getMessage() + "\n\n"
                    + "This message was submitted from the Editor's Choice Contact Us page.";
            
            mailMessage.setText(content);
            mailMessage.setFrom(message.getEmail()); // Depending on SMTP rules, this might be overwritten by the username.

            mailSender.send(mailMessage);
            System.out.println("Email successfully sent to parthvora2307@gmail.com regarding: " + message.getSubject());
        } catch (Exception e) {
            System.err.println("Failed to send email. Ensure application.yml has valid SMTP credentials: " + e.getMessage());
        }
    }

    public void sendPasswordResetEmail(String toEmail, String otp) {
        if (mailSender == null) {
            System.err.println("WARNING: JavaMailSender is not configured. Email will not be sent physically.");
            System.out.println("Mock Email Dispatch: Password Reset OTP for " + toEmail + " is: " + otp);
            return;
        }

        try {
            SimpleMailMessage mailMessage = new SimpleMailMessage();
            mailMessage.setTo(toEmail);
            mailMessage.setSubject("Editor's Choice - Password Reset Verification Code");
            
            String content = "Hello,\n\n"
                    + "We received a request to reset your password for your Editor's Choice account.\n\n"
                    + "Your password reset verification code is:\n"
                    + otp + "\n\n"
                    + "This code will expire in 15 minutes.\n\n"
                    + "If you did not request a password reset, please ignore this email or contact support if you have questions.\n\n"
                    + "Best regards,\nThe Editor's Choice Team";
            
            mailMessage.setText(content);
            mailMessage.setFrom("parthvora2307@gmail.com");

            mailSender.send(mailMessage);
            System.out.println("Password reset email successfully sent to: " + toEmail);
        } catch (Exception e) {
            System.err.println("Failed to send password reset email: " + e.getMessage());
        }
    }
}
