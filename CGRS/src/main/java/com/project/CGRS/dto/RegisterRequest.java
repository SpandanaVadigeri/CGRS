package com.project.CGRS.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RegisterRequest {

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Password is required")
    @Pattern(regexp = "^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\\-=\\[\\]{};':\"\\\\|,.<>\\/?]).{8,}$", 
             message = "Password must be at least 8 characters long, contain at least 1 uppercase letter and 1 special character")
    private String password;

    @NotBlank(message = "Phone number is required")
    @Pattern(regexp = "^[6-9]\\d{9}$", message = "Invalid Indian phone number")
    private String phone;

    @NotBlank(message = "Full name is required")
    private String fullName;

    @NotBlank(message = "Role is required")
    @Pattern(regexp = "ADMIN|CITIZEN|AUTHORITY",
            message = "Role must be ADMIN, CITIZEN, or AUTHORITY")
    private String role;

    // Required only for authorities
    private String department;
    private String designation;

    // Only mandatory for CITIZEN
    private String address;
    private String city;
    private String state;
    private String pincode;
}