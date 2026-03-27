package com.pos.service;

import com.pos.model.Role;
import com.pos.model.User;
import com.pos.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataLoader implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // create a default admin if none exists
        String adminEmail = "tigonemmanuel03@gmail.com";
        if (userRepository.findByUsername(adminEmail).isEmpty()) {
            User admin = new User();
            admin.setUsername(adminEmail);
            admin.setPassword(passwordEncoder.encode("admin"));
            admin.setRole(Role.ADMIN);
            userRepository.save(admin);
            System.out.println("Default admin created:  admin");
        }
        // create a default cashier for development/testing so cashier can login immediately
        String cashierEmail = "cashier@gmail.com";
        if (userRepository.findByUsername(cashierEmail).isEmpty()) {
            User cashier = new User();
            cashier.setUsername(cashierEmail);
            cashier.setPassword(passwordEncoder.encode("cashier"));
            cashier.setRole(Role.CASHIER);
            userRepository.save(cashier);
            System.out.println("Default cashier created: cashier@gmail.com / cashier");
        }
    }
}
