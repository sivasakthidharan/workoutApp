
package com.workout.workout.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import com.workout.workout.model.AppUser;
import com.workout.workout.repository.AppUserRepository;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;


@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173",allowCredentials = "true")
public class AuthController {

    private final AppUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthController(
            AppUserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // LOGIN API
    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest request,HttpServletRequest httpRequest,
            HttpSession session) {

        var user = userRepository.findByUserId(request.userId());

        if (user.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Invalid user ID or password"));
        }

        boolean passwordMatches = passwordEncoder.matches(
                request.password(),
                user.get().getPasswordHash()
        );

        if (!passwordMatches) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Invalid user ID or password"));
        }
        
        httpRequest.changeSessionId();

        session.setAttribute(
            "loggedInUserId",
            user.get().getUserId()
        );

        return ResponseEntity.ok(
                Map.of(
                    "message", "Login successful",
                    "userId", user.get().getUserId()
                )
        );
    }


    // REGISTER API
    @PostMapping("/register")
    public ResponseEntity<?> register(
            @RequestBody RegisterRequest request, HttpSession session) {

        if (request.userId() == null ||
                request.userId().isBlank() ||
                request.password() == null ||
                request.password().isBlank()) {

            return ResponseEntity.badRequest()
                    .body(Map.of("message", "All fields are required"));
        }

        if (request.password().length() < 6) {

            return ResponseEntity.badRequest()
                    .body(Map.of("message",
                            "Password must contain at least 6 characters"));
        }

        if (userRepository.findByUserId(request.userId()).isPresent()) {

            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "User ID already exists"));
        }

        AppUser newUser = new AppUser(
                request.userId(),
                passwordEncoder.encode(request.password())
        );

        userRepository.save(newUser);
        
     // ADD SESSION CODE HERE
        session.setAttribute(
            "loggedInUserId",
            newUser.getUserId()
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(
                    Map.of(
                        "message", "Account created successfully",
                        "userId", newUser.getUserId()
                    )
                );
    }


    public record LoginRequest(
            String userId,
            String password) {
    }

    public record RegisterRequest(
            String userId,
            String password) {
    }
}
