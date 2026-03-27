# Backend

Spring Boot backend for POS system
Full POS UI (Admin & Cashier dashboards)
Receipt PDF generation
Sales charts & reports

Mail / approval notes

- The backend sends notification emails to all users with role `ADMIN` when a cashier requests approval.
- By default, mail is not configured for development. The `MailService` will print a mock-send message to the application console when no SMTP settings are present.

To enable real SMTP email sending, add SMTP settings to `application.properties` (or your environment overrides). Example:

spring.mail.host=smtp.example.com
spring.mail.port=587
spring.mail.username=your-smtp-username
spring.mail.password=your-smtp-password
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true

After configuring SMTP restart the backend; approval requests will then send actual emails to admin addresses.
