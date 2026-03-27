package com.pos.service;

import com.pos.model.ApprovalRequest;
import com.pos.model.User;
import com.pos.model.Role;
import com.pos.repository.ApprovalRepository;
import com.pos.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;
import java.util.Random;

@Service
public class ApprovalService {

    @Autowired
    private ApprovalRepository approvalRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MailService mailService;

    private String generateCode() {
        Random rnd = new Random();
        int n = 100000 + rnd.nextInt(900000);
        return String.valueOf(n);
    }

    public ApprovalRequest createRequest(String email) {
        ApprovalRequest req = new ApprovalRequest();
        req.setEmail(email);
        req.setApproved(false);
        req.setExpiresAt(Instant.now().plus(30, ChronoUnit.MINUTES));
        approvalRepository.save(req);

        // notify all admins to approve — query explicitly for ADMIN role
        List<User> admins = userRepository.findByRole(Role.ADMIN);
        System.out.println("[ApprovalService] Notifying " + admins.size() + " admin(s) about approval request for: " + email);
        for (User u : admins) {
            String subject = "Cashier access request for " + email;
            String body = "A cashier with email " + email + " has requested access.\n"
                    + "Approve: http://localhost:8080/api/auth/approve/" + req.getId() + "\n";
            System.out.println("[ApprovalService] Sending notification to: " + u.getUsername());
            mailService.sendSimpleMail(u.getUsername(), subject, body);
        }

        return req;
    }

    public Optional<ApprovalRequest> approveRequest(Long id) {
        Optional<ApprovalRequest> opt = approvalRepository.findById(id);
        if (opt.isEmpty()) return Optional.empty();

        ApprovalRequest req = opt.get();
        if (req.isApproved()) return opt;

        String code = generateCode();
        req.setCode(code);
        req.setApproved(true);
        req.setExpiresAt(Instant.now().plus(10, ChronoUnit.MINUTES));
        approvalRepository.save(req);

        // send code to cashier
        String subject = "Your approval code";
        String body = "Your approval code: " + code + "\nIt expires in 10 minutes.";
        mailService.sendSimpleMail(req.getEmail(), subject, body);

        return Optional.of(req);
    }

    public boolean verifyCode(String email, String code) {
        Optional<ApprovalRequest> opt = approvalRepository.findByEmailAndCode(email, code);
        if (opt.isEmpty()) return false;
        ApprovalRequest req = opt.get();
        if (!req.isApproved()) return false;
        if (req.getExpiresAt() == null) return false;
        if (Instant.now().isAfter(req.getExpiresAt())) return false;
        return true;
    }
}
