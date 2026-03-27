package com.pos.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "approval_requests")
public class ApprovalRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String email;

    @Column(nullable = true)
    private String code;

    private Instant expiresAt;

    private boolean approved = false;

    public ApprovalRequest() {}

    public Long getId() { return id; }
    public String getEmail() { return email; }
    public String getCode() { return code; }
    public Instant getExpiresAt() { return expiresAt; }
    public boolean isApproved() { return approved; }

    public void setId(Long id) { this.id = id; }
    public void setEmail(String email) { this.email = email; }
    public void setCode(String code) { this.code = code; }
    public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }
    public void setApproved(boolean approved) { this.approved = approved; }
}
