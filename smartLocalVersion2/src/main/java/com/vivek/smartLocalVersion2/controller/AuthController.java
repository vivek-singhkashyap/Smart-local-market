package com.vivek.smartLocalVersion2.controller;

import com.vivek.smartLocalVersion2.dto.AuthDTOs.*;
import com.vivek.smartLocalVersion2.model.User;
import com.vivek.smartLocalVersion2.repository.ShopRepository;
import com.vivek.smartLocalVersion2.repository.UserRepository;
import com.vivek.smartLocalVersion2.security.JwtUtils;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final ShopRepository shopRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;
    private final AuthenticationManager authenticationManager;

    public AuthController(UserRepository userRepository, ShopRepository shopRepository,
                          PasswordEncoder passwordEncoder, JwtUtils jwtUtils,
                          AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.shopRepository = shopRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtils = jwtUtils;
        this.authenticationManager = authenticationManager;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest req) {
        if (userRepository.existsByEmail(req.email())) {
            return ResponseEntity.badRequest().body("Email already registered");
        }
        if (userRepository.existsByMobileNumber(req.mobileNumber())) {
            return ResponseEntity.badRequest().body("Mobile number already registered");
        }

        User user = new User(req.email(), req.mobileNumber(), passwordEncoder.encode(req.password()), req.fullName(), req.role());
        userRepository.save(user);

        return ResponseEntity.ok("Registration successful. Please login.");
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest req) {
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(req.email(), req.password()));
        User user = userRepository.findByEmail(req.email()).orElseThrow();
        String token = jwtUtils.generateToken(user.getEmail(), user.getRole().name());

        Long shopId = shopRepository.findByOwner(user).map(Shop -> Shop.getId()).orElse(null);

        return ResponseEntity.ok(new AuthResponse(token, user.getId(), user.getEmail(), user.getFullName(), user.getRole().name(), shopId));
    }
}