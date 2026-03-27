package com.pos.controller;

import com.pos.model.SaleItem;
import com.pos.model.User;
import com.pos.repository.UserRepository;
import com.pos.service.SaleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sales")
public class SaleController {

    @Autowired private SaleService saleService;
    @Autowired private UserRepository userRepository;

    @PostMapping
    public ResponseEntity<?> createSale(Authentication authentication, @RequestBody List<SaleItem> items) {
        try {
            String username = null;
            if (authentication != null && authentication.getPrincipal() instanceof UserDetails) {
                username = ((UserDetails) authentication.getPrincipal()).getUsername();
            }

            if (username == null) return ResponseEntity.status(401).body("Unauthorized");

            User user = userRepository.findByUsername(username).orElseThrow();

            var sale = saleService.createSale(user.getId(), items);
            return ResponseEntity.ok(sale);
        } catch (RuntimeException ex) {
            return ResponseEntity.status(400).body(ex.getMessage());
        } catch (Exception ex) {
            return ResponseEntity.status(500).body("Internal error");
        }
    }
}
