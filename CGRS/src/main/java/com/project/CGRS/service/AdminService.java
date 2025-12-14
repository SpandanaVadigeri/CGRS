package com.project.CGRS.service;

import com.project.CGRS.Model.*;
import com.project.CGRS.Repository.*;
import com.project.CGRS.dto.AdminAnalyticsDto;
import com.project.CGRS.dto.AuthorityDto;
import com.project.CGRS.dto.CategoryDto;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import jakarta.transaction.Transactional;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class AdminService {

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private AuthorityRepository authorityRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private GrievanceRepository grievanceRepository;

    @Autowired
    private org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    // Categories
    public List<CategoryDto> listCategories() {
        return categoryRepository.findAll().stream()
                .map(c -> new CategoryDto(c.getCategoryId(), c.getCategoryName(), c.getDescription()))
                .collect(Collectors.toList());
    }

    public CategoryDto createCategory(CategoryDto dto) {
        Category cat = new Category();
        cat.setCategoryName(dto.getCategoryName());
        cat.setDescription(dto.getDescription());
        Category saved = categoryRepository.save(cat);
        return new CategoryDto(saved.getCategoryId(), saved.getCategoryName(), saved.getDescription());
    }

    public CategoryDto updateCategory(Long id, CategoryDto dto) {
        Category cat = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found"));
        cat.setCategoryName(dto.getCategoryName());
        cat.setDescription(dto.getDescription());
        Category saved = categoryRepository.save(cat);
        return new CategoryDto(saved.getCategoryId(), saved.getCategoryName(), saved.getDescription());
    }

    public void deleteCategory(Long id) {
        Category cat = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found"));
        categoryRepository.delete(cat);
    }

    // Authorities (create authority with existing user or create user+authority)
    public List<AuthorityDto> listAuthorities() {
        return authorityRepository.findAll().stream()
                .map(a -> {
                    User u = a.getUser();
                    return new AuthorityDto(
                            a.getAuthorityId(),
                            u != null ? u.getUserId() : null,
                            u != null ? u.getFullName() : null,
                            u != null ? u.getEmail() : null,
                            null, // Password (don't return password)
                            u != null ? u.getPhone() : null,
                            a.getDepartment(),
                            a.getDesignation()
                    );
                }).collect(Collectors.toList());
    }

    public AuthorityDto createAuthority(AuthorityDto dto) {
        // 1. Check if email exists
        if (userRepository.findByEmail(dto.getEmail()).isPresent()) {
            throw new RuntimeException("Email already exists");
        }

        // 2. Create User
        User user = new User();
        user.setEmail(dto.getEmail());
        user.setPassword(passwordEncoder.encode(dto.getPassword()));
        user.setFullName(dto.getFullName());
        user.setPhone(dto.getPhone());
        // Force role to AUTHORITY
        user.setRole(UserRole.AUTHORITY);
        user.setActive(true);
        user.setEmailVerified(true); // Trust Admin created users

        User savedUser = userRepository.save(user);

        // 3. Create Authority Profile
        Authority authority = new Authority();
        authority.setUser(savedUser);
        authority.setDepartment(dto.getDepartment());
        authority.setDesignation(dto.getDesignation());
        
        Authority savedAuth = authorityRepository.save(authority);

        return new AuthorityDto(
            savedAuth.getAuthorityId(),
            savedUser.getUserId(),
            savedUser.getFullName(),
            savedUser.getEmail(),
            null, // Don't return password
            savedUser.getPhone(),
            savedAuth.getDepartment(),
            savedAuth.getDesignation()
        );
    }

    public AuthorityDto updateAuthority(Long authorityId, String department, String designation) {
        Authority auth = authorityRepository.findById(authorityId).orElseThrow(() -> new RuntimeException("Authority not found"));
        auth.setDepartment(department);
        auth.setDesignation(designation);
        Authority saved = authorityRepository.save(auth);
        User u = saved.getUser();
        return new AuthorityDto(
            saved.getAuthorityId(),
            u != null ? u.getUserId() : null,
            u != null ? u.getFullName() : null,
            u != null ? u.getEmail() : null,
            null,
            u != null ? u.getPhone() : null,
            saved.getDepartment(),
            saved.getDesignation()
        );
    }

    public void deleteAuthority(Long id) {
        Authority a = authorityRepository.findById(id).orElseThrow(() -> new RuntimeException("Authority not found"));
        authorityRepository.delete(a);
    }

    // Grievances - admin: list all with optional status or page (for simplicity return all)
    public List<com.project.CGRS.dto.GrievanceDto> listAllGrievances() {
        return grievanceRepository.findAll().stream()
                .map(g -> {
                    // map to existing GrievanceDto constructor
                    return new com.project.CGRS.dto.GrievanceDto(
                            g.getGrievanceId(),
                            g.getTrackingId(),
                            g.getDescription(),
                            g.getStatus().toString(),
                            g.getPriority()!=null?g.getPriority().toString():null,
                            g.getLatitude(),
                            g.getLongitude(),
                            g.getCategory()!=null?g.getCategory().getCategoryName():null,
                            g.getCitizen()!=null && g.getCitizen().getUser()!=null?g.getCitizen().getUser().getFullName():null,
                            g.getAssignedTo()!=null && g.getAssignedTo().getUser()!=null?g.getAssignedTo().getUser().getFullName():"Unassigned",
                            g.getCreatedAt(),
                            g.getResolvedAt(),
                            g.getAttachments() != null
                                    ? g.getAttachments().stream()
                                    .map(a -> "/" + a.getFilePath())
                                    .collect(Collectors.toList())
                                    : List.of()
                    );
                }).collect(Collectors.toList());
    }

    // Analytics
    public AdminAnalyticsDto getAnalytics() {
        long total = grievanceRepository.count();

        Map<String, Long> byStatus = Arrays.stream(com.project.CGRS.Model.GrievanceStatus.values())
                .collect(Collectors.toMap(Enum::name, s -> grievanceRepository.countByStatus(com.project.CGRS.Model.GrievanceStatus.valueOf(s.name()))));

        Map<String, Long> byCategory = new HashMap<>();
        grievanceRepository.findAll().forEach(g -> {
            String cat = g.getCategory()!=null?g.getCategory().getCategoryName():"Unknown";
            byCategory.put(cat, byCategory.getOrDefault(cat, 0L) + 1);
        });

        // monthly trend yyyy-MM
        Map<String, Long> monthly = new TreeMap<>();
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-MM");
        grievanceRepository.findAll().forEach(g -> {
            if (g.getCreatedAt() != null) {
                String key = g.getCreatedAt().format(fmt);
                monthly.put(key, monthly.getOrDefault(key, 0L) + 1);
            }
        });

        return new AdminAnalyticsDto(total, byStatus, byCategory, monthly);
    }
}