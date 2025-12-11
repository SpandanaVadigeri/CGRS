package com.project.CGRS.controller;

import com.project.CGRS.dto.*;
import com.project.CGRS.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:3000")
public class AuthController {

    @Autowired
    private UserService userService;

    // ✅ REGISTER
    @PostMapping("/register")
    public ResponseEntity<ApiResponse> register(
            @Valid @RequestBody RegisterRequest request) {

        String message = userService.register(request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(new ApiResponse(true, message));
    }

    // ✅ LOGIN
    @PostMapping("/login")
    public ResponseEntity<ApiResponse> login(
            @Valid @RequestBody LoginRequest request) {

        String token = userService.login(request);
        LoginResponse loginResponse = new LoginResponse(token);

        return ResponseEntity.ok(
                new ApiResponse(true, "Login successful", loginResponse)
        );
    }

    // ✅ GET CURRENT LOGGED-IN USER
    @GetMapping("/me")
    public ResponseEntity<UserDto> getCurrentUser() {

        String email = (String) SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getPrincipal();

        UserDto user = userService.getUserByEmail(email);
        return ResponseEntity.ok(user);
    }
}
