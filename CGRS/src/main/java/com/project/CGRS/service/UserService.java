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

    // inside UserService class (replace register, login, mapToUserDto, etc.)

    public String register(RegisterRequest request){
        if(userRepository.findByEmail(request.getEmail()).isPresent()){
            throw new RuntimeException("Email already registered");
        }

        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setFullName(request.getFullName()); // corrected method name
        user.setRole(UserRole.valueOf(request.getRole()));
        user.setEmailVerified(false);
        user.setActive(true);

        User savedUser = userRepository.save(user);

        if("CITIZEN".equals(request.getRole())){
            Citizen citizen = new Citizen();
            citizen.setUser(savedUser);
            citizenRepository.save(citizen);
        } else if("AUTHORITY".equals(request.getRole())){
            Authority authority = new Authority();
            authority.setUser(savedUser);
            authority.setDepartment(request.getDepartment());
            authorityRepository.save(authority);
        }
        return "User registered successfully";
    }

    public String login(LoginRequest request){
        Optional<User> user = userRepository.findByEmail(request.getEmail());
        if(!user.isPresent()){
            throw new RuntimeException("Invalid email or password");
        }

        if(!passwordEncoder.matches(request.getPassword(), user.get().getPassword())){
            throw new RuntimeException("Invalid email or password");
        }

        return jwtTokenProvider.generateToken(request.getEmail());
    }

    public UserDto getUserByEmail(String email){
        Optional<User> user = userRepository.findByEmail(email);
        if(!user.isPresent()){
            throw new RuntimeException("user not found");
        }
        return mapToUserDto(user.get());
    }

    private UserDto mapToUserDto(User user){
        return new UserDto(
                user.getUserId(),
                user.getEmail(),
                user.getPhone(),
                user.getFullName(),         // corrected getter
                user.getRole().toString(),
                user.isEmailVerified(),
                user.getCreatedAt()
        );
    }
}
