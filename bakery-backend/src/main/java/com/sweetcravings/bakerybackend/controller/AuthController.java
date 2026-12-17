
package com.sweetcravings.bakerybackend.controller;

import com.sweetcravings.bakerybackend.dto.LoginRequest;
import com.sweetcravings.bakerybackend.dto.RegisterRequest;
import com.sweetcravings.bakerybackend.entity.User;
import com.sweetcravings.bakerybackend.repository.UserRepository;
import com.sweetcravings.bakerybackend.security.JwtService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthController(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(
            @Valid @RequestBody RegisterRequest request) {

        if (userRepository.existsByEmailIgnoreCase(request.getEmail())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Email is already registered"));
        }

        User user = new User();

       user.setName(request.getName().trim());
user.setEmail(request.getEmail().trim().toLowerCase());
user.setPhone(request.getPhone());
user.setPassword(passwordEncoder.encode(request.getPassword()));
user.setRole("ROLE_CUSTOMER");

        User savedUser = userRepository.save(user);

        String token = jwtService.generateToken(savedUser);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of(
                        "message", "Registration successful",
                        "token", token,
                        "id", savedUser.getId(),
                        "name", savedUser.getName(),
                        "email", savedUser.getEmail(),
"phone", savedUser.getPhone(),
"role", savedUser.getRole()
                )
        );
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @Valid @RequestBody LoginRequest request) {

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail().trim().toLowerCase(),
                        request.getPassword()
                )
        );

        User user = userRepository
                .findByEmailIgnoreCase(request.getEmail())
                .orElseThrow();

        String token = jwtService.generateToken(user);

        return ResponseEntity.ok(
                Map.of(
                        "message", "Login successful",
                        "token", token,
                        "id", user.getId(),
                        "name", user.getName(),
                       "email", user.getEmail(),
"phone", user.getPhone() == null ? "" : user.getPhone(),
"role", user.getRole()
                )
        );
    }
}
