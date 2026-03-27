package com.pos.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class MailService {

    @Autowired(required = false)
    private JavaMailSender mailSender;

    public void sendSimpleMail(String to, String subject, String text) {
        if (mailSender == null) {
            // If mail not configured, log to console for dev and warn in logs.
            System.out.println("[MailService - mock send] Mail sender not configured. " +
                    "To: " + to + " Subject: " + subject + "\n" + text);
            System.out.println("[MailService] To enable real emails, set SMTP properties in application.properties:");
            System.out.println("spring.mail.host=...\nspring.mail.port=...\nspring.mail.username=...\nspring.mail.password=...\nspring.mail.properties.mail.smtp.auth=true\nspring.mail.properties.mail.smtp.starttls.enable=true");
            return;
        }

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject(subject);
        message.setText(text);
        mailSender.send(message);
    }
}
