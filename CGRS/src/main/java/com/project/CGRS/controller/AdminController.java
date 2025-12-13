package com.project.CGRS.controller;

import com.project.CGRS.dto.AdminAnalyticsDto;
import com.project.CGRS.dto.AuthorityDto;
import com.project.CGRS.dto.CategoryDto;
import com.project.CGRS.service.AdminService;
import com.project.CGRS.dto.GrievanceDto;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:3000")
public class AdminController {

    @Autowired
    private AdminService adminService;

    // Categories
    @GetMapping("/categories")
    public ResponseEntity<List<CategoryDto>> listCategories() {
        return ResponseEntity.ok(adminService.listCategories());
    }

    @PostMapping("/categories")
    public ResponseEntity<CategoryDto> createCategory(@RequestBody CategoryDto dto) {
        return ResponseEntity.ok(adminService.createCategory(dto));
    }

    @PutMapping("/categories/{id}")
    public ResponseEntity<CategoryDto> updateCategory(@PathVariable Long id, @RequestBody CategoryDto dto) {
        return ResponseEntity.ok(adminService.updateCategory(id, dto));
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<?> deleteCategory(@PathVariable Long id) {
        adminService.deleteCategory(id);
        return ResponseEntity.ok().build();
    }

    // Authorities
    @GetMapping("/authorities")
    public ResponseEntity<List<AuthorityDto>> listAuthorities() {
        return ResponseEntity.ok(adminService.listAuthorities());
    }

    @PostMapping("/authorities")
    public ResponseEntity<AuthorityDto> createAuthority(@RequestParam Long userId,
                                                        @RequestParam String department,
                                                        @RequestParam String designation) {
        return ResponseEntity.ok(adminService.createAuthority(userId, department, designation));
    }

    @PutMapping("/authorities/{id}")
    public ResponseEntity<AuthorityDto> updateAuthority(@PathVariable Long id,
                                                        @RequestParam String department,
                                                        @RequestParam String designation) {
        return ResponseEntity.ok(adminService.updateAuthority(id, department, designation));
    }

    @DeleteMapping("/authorities/{id}")
    public ResponseEntity<?> deleteAuthority(@PathVariable Long id) {
        adminService.deleteAuthority(id);
        return ResponseEntity.ok().build();
    }

    // Grievances
    @GetMapping("/grievances")
    public ResponseEntity<List<GrievanceDto>> listGrievances() {
        return ResponseEntity.ok(adminService.listAllGrievances());
    }

    // Analytics
    @GetMapping("/analytics")
    public ResponseEntity<AdminAnalyticsDto> analytics() {
        return ResponseEntity.ok(adminService.getAnalytics());
    }
}