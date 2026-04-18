package com.eventix.eventix_backend.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.eventix.eventix_backend.entity.User;
import com.eventix.eventix_backend.repository.UserRepository;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepo;

    // ✅ REGISTER
    public User register(User user) {
        if (userRepo.findByUsername(user.getUsername()) != null) {
            throw new RuntimeException("Username already exists");
        }
        return userRepo.save(user);
    }

    // ✅ LOGIN WITH ROLE
    public User login(String username, String password, String role) {

        User user = userRepo.findByUsername(username);

        if (user == null) {
            throw new RuntimeException("User not found");
        }

        if (!user.getPassword().equals(password)) {
            throw new RuntimeException("Invalid password");
        }

        if (user.getRole() == null || !user.getRole().equalsIgnoreCase(role)) {
            throw new RuntimeException("Role mismatch or user has no role");
        }

        return user;
    }
}
