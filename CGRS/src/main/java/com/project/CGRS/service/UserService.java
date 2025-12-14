package com.project.CGRS.service;

import com.project.CGRS.Model.Authority;
import com.project.CGRS.Model.Citizen;
import com.project.CGRS.Model.User;
import com.project.CGRS.Model.UserRole;
import com.project.CGRS.Repository.AuthorityRepository;
import com.project.CGRS.Repository.CitizenRepository;
import com.project.CGRS.Repository.UserRepository;
import com.project.CGRS.dto.LoginRequest;
import com.project.CGRS.dto.RegisterRequest;
import com.project.CGRS.dto.UserDto;
import com.project.CGRS.security.JwtTokenProvider;
import jakarta.transaction.Transaction;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@Transactional
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CitizenRepository citizenRepository;

    @Autowired
    private AuthorityRepository authorityRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    // =====================================================
    // REGISTER USER (ADMIN / CITIZEN / AUTHORITY)
    // =====================================================
    public String register(RegisterRequest request) {

        // 1️⃣ Check duplicate email
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("Email already registered");
        }

        if (userRepository.findByPhone(request.getPhone()).isPresent()) {
            throw new RuntimeException("Phone number already registered");
        }

        // 2️⃣ Role-based validation
        // ONLY Allow CITIZEN to self-register
        if (!UserRole.CITIZEN.name().equals(request.getRole())) {
             throw new RuntimeException("Only Citizens can register publicly. Authorities must be added by Admin.");
        }

        if (request.getAddress() == null || request.getCity() == null ||
            request.getState() == null || request.getPincode() == null) {
                throw new RuntimeException("Citizen address details required");
        }

        // 3️⃣ Create User
        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setFullName(request.getFullName());
        user.setRole(UserRole.valueOf(request.getRole()));
        user.setEmailVerified(false);
        user.setActive(true);

        User savedUser = userRepository.save(user);

        // 4️⃣ Create Citizen profile
        Citizen citizen = new Citizen();
        citizen.setUser(savedUser);
        citizen.setAddress(request.getAddress());
        citizen.setCity(request.getCity());
        citizen.setState(request.getState());
        citizen.setPincode(request.getPincode());

        citizenRepository.save(citizen);

        // 6️⃣ ADMIN → only User table entry (no extra profile)
        return "User registered successfully";
    }

    // =====================================================
    // LOGIN
    // =====================================================
    public String login(LoginRequest request) {

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid email or password");
        }

        return jwtTokenProvider.generateToken(request.getEmail());
    }

    // =====================================================
    // GET CURRENT USER
    // =====================================================
    public UserDto getUserByEmail(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return mapToUserDto(user);
    }

    private UserDto mapToUserDto(User user) {
        return new UserDto(
                user.getUserId(),
                user.getEmail(),
                user.getPhone(),
                user.getFullName(),
                user.getRole().toString(),
                user.isEmailVerified(),
                user.getCreatedAt()
        );
    }
}
