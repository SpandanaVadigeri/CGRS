package com.project.CGRS.service;

import com.project.CGRS.Model.*;
import com.project.CGRS.Repository.*;
import com.project.CGRS.dto.GrievanceDto;
import com.project.CGRS.dto.SubmitGrievanceRequest;
import com.project.CGRS.dto.UpdateGrievanceRequest;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class GrievanceService {

    @Autowired
    private GrievanceRepository grievanceRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CitizenRepository citizenRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private AuthorityRepository authorityRepository;

    @Autowired
    private StatusUpdateRepository statusUpdateRepository;

    @Autowired
    private AttachmentRepository attachmentRepository;



    // ------------------------------------------------------
    //  SUBMIT GRIEVANCE (FIXED WITH CITIZEN MAPPING)
    // ------------------------------------------------------
    public GrievanceDto submitGrievance(SubmitGrievanceRequest request, String citizenEmail) {

        // 1. Fetch User
        User user = userRepository.findByEmail(citizenEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // 2. Fetch Citizen entity
        Citizen citizen = citizenRepository.findByUser(user)
                .orElseThrow(() -> new RuntimeException("Citizen profile not found"));

        // 3. Find Category
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        // 4. Create grievance
        Grievance grievance = new Grievance();
        grievance.setTrackingId(generateTrackingId());
        grievance.setCitizen(citizen);
        grievance.setCategory(category);
        grievance.setDescription(request.getDescription());
        grievance.setLatitude(request.getLatitude());
        grievance.setLongitude(request.getLongitude());
        grievance.setStatus(GrievanceStatus.OPEN);
        grievance.setPriority(GrievancePriority.valueOf(request.getPriority()));
        grievance.setCreatedAt(LocalDateTime.now());

        Grievance saved = grievanceRepository.save(grievance);

        // 5. Auto-assign to appropriate authority
        autoAssignGrievance(saved);

        return mapToGrievanceDto(saved);
    }



    // ------------------------------------------------------
    //  AUTO ASSIGN LOGIC
    // ------------------------------------------------------
    public void autoAssignGrievance(Grievance grievance) {

        List<Authority> authorities = authorityRepository.findAll().stream()
                .filter(a -> a.getAssignedCategories().contains(grievance.getCategory()))
                .collect(Collectors.toList());

        if (!authorities.isEmpty()) {

            // Assign to authority with least pending IN_PROGRESS grievances
            Authority authority = authorities.stream()
                    .min(Comparator.comparingLong(a ->
                            grievanceRepository.countByAssignedToAndStatus(a, GrievanceStatus.IN_PROGRESS)))
                    .orElse(authorities.get(0));

            grievance.setAssignedTo(authority);
            grievance.setStatus(GrievanceStatus.ASSIGNED);
            grievanceRepository.save(grievance);
        }
    }



    // ------------------------------------------------------
    //  UPDATE GRIEVANCE STATUS
    // ------------------------------------------------------
    public GrievanceDto updateGrievanceStatus(Long grievanceId,
                                              UpdateGrievanceRequest request,
                                              String userEmail) {

        Grievance grievance = grievanceRepository.findById(grievanceId)
                .orElseThrow(() -> new RuntimeException("Grievance not found"));

        GrievanceStatus newStatus = GrievanceStatus.valueOf(request.getStatus());
        grievance.setStatus(newStatus);

        // If resolved, set timestamp
        if (newStatus == GrievanceStatus.RESOLVED) {
            grievance.setResolvedAt(LocalDateTime.now());
        }

        Grievance updated = grievanceRepository.save(grievance);

        // Record status update
        StatusUpdate statusUpdate = new StatusUpdate();
        statusUpdate.setGrievance(updated);
        statusUpdate.setStatus(newStatus);
        statusUpdate.setComments(request.getComments());
        statusUpdate.setUpdatedBy(userEmail);
        statusUpdate.setUpdatedAt(LocalDateTime.now());
        statusUpdateRepository.save(statusUpdate);

        return mapToGrievanceDto(updated);
    }



    // ------------------------------------------------------
    //  FETCH BY STATUS
    // ------------------------------------------------------
    public List<GrievanceDto> getGrievanceByStatus(GrievanceStatus status) {
        return grievanceRepository.findByStatus(status).stream()
                .map(this::mapToGrievanceDto)
                .collect(Collectors.toList());
    }



    // ------------------------------------------------------
    //  GET BY TRACKING ID
    // ------------------------------------------------------
    public GrievanceDto getGrievanceByTrackingId(String trackingId) {
        Grievance grievance = grievanceRepository.findByTrackingId(trackingId)
                .orElseThrow(() -> new RuntimeException("Grievance not found"));
        return mapToGrievanceDto(grievance);
    }



    // ------------------------------------------------------
    //  TRACKING ID GENERATOR
    // ------------------------------------------------------
    private String generateTrackingId() {
        long t = System.currentTimeMillis();
        int r = (int) (Math.random() * 9000) + 1000;
        return "CGRS-" + t + "-" + r;
    }



    // ------------------------------------------------------
    //  DTO MAPPER (FIXED)
    // ------------------------------------------------------
    private GrievanceDto mapToGrievanceDto(Grievance grievance) {

        String citizenName = grievance.getCitizen() != null &&
                grievance.getCitizen().getUser() != null
                ? grievance.getCitizen().getUser().getFullName()
                : null;

        String assignedTo = grievance.getAssignedTo() != null &&
                grievance.getAssignedTo().getUser() != null
                ? grievance.getAssignedTo().getUser().getFullName()
                : "Unassigned";

        return new GrievanceDto(
                grievance.getGrievanceId(),
                grievance.getTrackingId(),
                grievance.getDescription(),
                grievance.getStatus().toString(),
                grievance.getPriority() != null ? grievance.getPriority().toString() : null,
                grievance.getLatitude(),
                grievance.getLongitude(),
                grievance.getCategory() != null ? grievance.getCategory().getCategoryName() : null,
                citizenName,
                assignedTo,
                grievance.getCreatedAt(),
                grievance.getResolvedAt()
        );
    }
}