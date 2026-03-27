package com.pos.repository;

import com.pos.model.ApprovalRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ApprovalRepository extends JpaRepository<ApprovalRequest, Long> {
    Optional<ApprovalRequest> findByEmailAndCode(String email, String code);
}
