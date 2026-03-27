package com.pos.controller;

import com.pos.model.ApprovalRequest;
import com.pos.repository.ApprovalRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private ApprovalRepository approvalRepository;

    @GetMapping("/approvals")
    public ResponseEntity<?> listApprovals() {
        List<ApprovalRequest> list = approvalRepository.findAll();
        var out = list.stream().map(r -> Map.of(
            "id", r.getId(),
            "email", r.getEmail(),
            "code", r.getCode(),
            "approved", r.isApproved(),
            "expiresAt", r.getExpiresAt()
        )).collect(Collectors.toList());
        return ResponseEntity.ok(out);
    }
}
