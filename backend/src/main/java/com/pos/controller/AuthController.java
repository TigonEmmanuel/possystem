package com.pos.controller;

import com.pos.model.User;
import com.pos.repository.UserRepository;
import com.pos.security.JwtUtil;
import com.pos.service.ApprovalService;
import com.pos.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

	@Autowired
	private AuthenticationManager authenticationManager;

	@Autowired
	private JwtUtil jwtUtil;

	@Autowired
	private UserRepository userRepository;

	@Autowired
	private AuthService authService;

	@Autowired
	private ApprovalService approvalService;

	@PostMapping("/login")
	public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
		String email = body.get("email");
		String password = body.get("password");

		try {
			authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email, password));
			User u = userRepository.findByUsername(email).orElseThrow();
			String token = jwtUtil.generateToken(u.getUsername());
			return ResponseEntity.ok(Map.of(
					"token", token,
					"role", u.getRole().name(),
					"username", u.getUsername()
			));
		} catch (AuthenticationException ex) {
			return ResponseEntity.status(401).body(Map.of("message", "Invalid credentials"));
		}
	}

	@PostMapping("/register")
	public ResponseEntity<?> register(@RequestBody Map<String, String> body) {
		String email = body.get("email");
		String password = body.get("password");
		if (email == null || password == null) {
			return ResponseEntity.badRequest().body(Map.of("message", "email and password required"));
		}
		User u = new User();
		u.setUsername(email);
		u.setPassword(password);
		// default role is CASHIER as implemented in AuthService.register
		User created = authService.register(u);
		return ResponseEntity.ok(Map.of(
				"username", created.getUsername(),
				"role", created.getRole().name()
		));
	}

	@PostMapping("/cashier-request")
	public ResponseEntity<?> requestCashier(@RequestBody Map<String, String> body) {
		String email = body.get("email");
		// verify user exists and is a cashier
		var opt = userRepository.findByUsername(email);
		if (opt.isEmpty()) {
			return ResponseEntity.status(404).body(Map.of("message", "User not found"));
		}
		User u = opt.get();
		if (u.getRole() == null || !u.getRole().name().equals("CASHIER")) {
			return ResponseEntity.status(400).body(Map.of("message", "User is not a cashier"));
		}

		approvalService.createRequest(email);
		return ResponseEntity.ok(Map.of("message", "Approval requested"));
	}

	@GetMapping("/approve/{id}")
	public ResponseEntity<?> approve(@PathVariable Long id) {
		var opt = approvalService.approveRequest(id);
		if (opt.isEmpty()) return ResponseEntity.status(404).body(Map.of("message", "Request not found"));
		return ResponseEntity.ok(Map.of("message", "Approved and code sent to cashier"));
	}

	@PostMapping("/verify-code")
	public ResponseEntity<?> verifyCode(@RequestBody Map<String, String> body) {
		String email = body.get("email");
		String code = body.get("code");
		boolean ok = approvalService.verifyCode(email, code);
		if (!ok) return ResponseEntity.status(400).body(Map.of("message", "Invalid or expired code"));

		// issue token
		User u = userRepository.findByUsername(email).orElseThrow();
		String token = jwtUtil.generateToken(u.getUsername());
		return ResponseEntity.ok(Map.of(
				"token", token,
				"role", u.getRole().name(),
				"username", u.getUsername()
		));
	}

	@GetMapping("/me")
	public ResponseEntity<?> me(org.springframework.security.core.Authentication authentication) {
		if (authentication == null || !(authentication.getPrincipal() instanceof org.springframework.security.core.userdetails.UserDetails)) {
			return ResponseEntity.status(401).body(Map.of("message", "Unauthorized"));
		}
		org.springframework.security.core.userdetails.UserDetails ud = (org.springframework.security.core.userdetails.UserDetails) authentication.getPrincipal();
		var opt = userRepository.findByUsername(ud.getUsername());
		if (opt.isEmpty()) return ResponseEntity.status(404).body(Map.of("message","User not found"));
		User u = opt.get();
		return ResponseEntity.ok(Map.of(
				"username", u.getUsername(),
				"role", u.getRole() == null ? null : u.getRole().name()
		));
	}
}

