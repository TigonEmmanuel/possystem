package com.pos.controller;

import com.pos.model.Role;
import com.pos.model.User;
import com.pos.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
public class UsersController {

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/cashiers")
    public ResponseEntity<?> listCashierFirstNames() {
        List<User> users = userRepository.findByRole(Role.CASHIER);
        // derive a human-friendly first name from username if possible
        Set<String> firstNames = users.stream()
                .map(User::getUsername)
                .map(u -> {
                    if (u == null) return "";
                    String trimmed = u.trim();
                    if (trimmed.contains(" ")) return trimmed.split(" ")[0];
                    if (trimmed.contains("@")) return trimmed.split("@")[0];
                    return trimmed;
                })
                .filter(s -> !s.isBlank())
                .collect(Collectors.toSet());

        return ResponseEntity.ok(firstNames);
    }
}
