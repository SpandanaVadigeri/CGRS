package com.project.CGRS.controller;

import com.project.CGRS.Model.GrievanceStatus;
import com.project.CGRS.dto.ApiResponse;
import com.project.CGRS.dto.GrievanceDto;
import com.project.CGRS.dto.SubmitGrievanceRequest;
import com.project.CGRS.dto.UpdateGrievanceRequest;
import com.project.CGRS.service.GrievanceService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/grievances")
@CrossOrigin(origins = "http://localhost:3000")
public class GrievanceController {

    @Autowired
    private GrievanceService grievanceService;

    // ✅ SUBMIT GRIEVANCE (Citizen)
    @PostMapping("/submit")
    public ResponseEntity<ApiResponse> submitGrievance(
            @Valid @RequestBody SubmitGrievanceRequest request) {

        String citizenEmail = (String) SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getPrincipal();

        GrievanceDto grievance =
                grievanceService.submitGrievance(request, citizenEmail);

        return ResponseEntity.ok(
                new ApiResponse(true, "Grievance submitted successfully", grievance)
        );
    }

    // ✅ UPDATE STATUS (Authority/Admin)
    @PutMapping("/{grievanceId}/status")
    public ResponseEntity<ApiResponse> updateStatus(
            @PathVariable Long grievanceId,
            @Valid @RequestBody UpdateGrievanceRequest request) {

        String userEmail = (String) SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getPrincipal();

        GrievanceDto grievance =
                grievanceService.updateGrievanceStatus(grievanceId, request, userEmail);

        return ResponseEntity.ok(
                new ApiResponse(true, "Status updated successfully", grievance)
        );
    }

    // ✅ TRACK GRIEVANCE (Public)
    @GetMapping("/tracking/{trackingId}")
    public ResponseEntity<GrievanceDto> getByTrackingId(
            @PathVariable String trackingId) {

        GrievanceDto grievance =
                grievanceService.getGrievanceByTrackingId(trackingId);

        return ResponseEntity.ok(grievance);
    }

    // ✅ FILTER BY STATUS
    @GetMapping("/status/{status}")
    public ResponseEntity<List<GrievanceDto>> getByStatus(
            @PathVariable String status) {

        GrievanceStatus grievanceStatus =
                GrievanceStatus.valueOf(status.toUpperCase());

        List<GrievanceDto> grievances =
                grievanceService.getGrievancesByStatus(grievanceStatus);

        return ResponseEntity.ok(grievances);

    }

    @PostMapping(
            value = "/submit",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<ApiResponse> submitGrievance(
            @RequestPart("data") SubmitGrievanceRequest request,
            @RequestPart(value = "files", required = false) MultipartFile[] files
    ) {

        String citizenEmail = (String) SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getPrincipal();

        GrievanceDto grievance =
                grievanceService.submitGrievance(request, files, citizenEmail);

        return ResponseEntity.ok(
                new ApiResponse(true, "Grievance submitted successfully", grievance)
        );
    }
}

