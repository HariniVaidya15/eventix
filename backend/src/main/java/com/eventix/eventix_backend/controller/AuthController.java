package com.eventix.eventix_backend.controller;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.eventix.eventix_backend.dto.LoginRequest;
import com.eventix.eventix_backend.dto.RegisterRequest;
import com.eventix.eventix_backend.entity.User;   // ✅ THIS LINE
import com.eventix.eventix_backend.service.AuthService;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private AuthService service;

    // REGISTER
    @PostMapping("/register")
    public User register(@RequestBody RegisterRequest req) {

        User u = new User();
        u.setUsername(req.getUsername());
        u.setEmail(req.getEmail());
        u.setPassword(req.getPassword());
        u.setRole(req.getRole()); // IMPORTANT

        return service.register(u);
    }

    // LOGIN
    @PostMapping("/login")
    public User login(@RequestBody LoginRequest req) {

        return service.login(
            req.getUsername(),
            req.getPassword(),
            req.getRole()

        );
    }
}