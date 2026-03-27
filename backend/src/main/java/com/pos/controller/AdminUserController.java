package com.pos.controller;

import com.pos.model.Role;
import com.pos.model.User;
import com.pos.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/users")
public class AdminUserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @GetMapping
    public ResponseEntity<?> listUsers() {
        List<User> users = userRepository.findAll();
        var out = users.stream().map(u -> Map.of(
                "id", u.getId(),
                "username", u.getUsername(),
                "role", u.getRole() == null ? null : u.getRole().name()
        )).collect(Collectors.toList());
        return ResponseEntity.ok(out);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getUser(@PathVariable Long id) {
        var opt = userRepository.findById(id);
        if (opt.isEmpty()) return ResponseEntity.status(404).body(Map.of("message","User not found"));
        User u = opt.get();
        return ResponseEntity.ok(Map.of(
                "id", u.getId(),
                "username", u.getUsername(),
                "role", u.getRole() == null ? null : u.getRole().name()
        ));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody Map<String, String> body) {
        var opt = userRepository.findById(id);
        if (opt.isEmpty()) return ResponseEntity.status(404).body(Map.of("message","User not found"));
        User u = opt.get();
        if (body.containsKey("username")) u.setUsername(body.get("username"));
        if (body.containsKey("password") && body.get("password") != null && !body.get("password").isBlank()) {
            u.setPassword(passwordEncoder.encode(body.get("password")));
        }
        if (body.containsKey("role")) {
            try {
                u.setRole(Role.valueOf(body.get("role")));
            } catch (Exception e) { /* ignore invalid role */ }
        }
        userRepository.save(u);
        return ResponseEntity.ok(Map.of("message","updated"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        if (!userRepository.existsById(id)) return ResponseEntity.status(404).body(Map.of("message","User not found"));
        userRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message","deleted"));
    }
}
