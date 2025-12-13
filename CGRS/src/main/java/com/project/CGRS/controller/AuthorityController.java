package com.project.CGRS.controller;

import com.project.CGRS.Model.GrievanceStatus;
import com.project.CGRS.dto.GrievanceDto;
import com.project.CGRS.dto.UpdateGrievanceRequest;
import com.project.CGRS.service.AuthorityService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/authority")
@CrossOrigin(origins = "http://localhost:3000")
public class AuthorityController {

    @Autowired
    private AuthorityService authorityService;

    // 1. Get grievances assigned to this authority
    @GetMapping("/assigned")
    public ResponseEntity<List<GrievanceDto>> getAssigned(@RequestParam String email) {
        return ResponseEntity.ok(authorityService.getAssignedGrievances(email));
    }

    // 2. Update grievance status (IN_PROGRESS, RESOLVED)
    @PutMapping("/{grievanceId}/status")
    public ResponseEntity<GrievanceDto> updateStatus(
            @PathVariable Long grievanceId,
            @RequestBody UpdateGrievanceRequest request,
            @RequestParam String email
    ) {
        return ResponseEntity.ok(authorityService.updateStatus(grievanceId, request, email));
    }

    // 3. Get analytics only for this authority
    @GetMapping("/analytics")
    public ResponseEntity<?> analytics(@RequestParam String email) {
        return ResponseEntity.ok(authorityService.getAuthorityAnalytics(email));
    }
}