package com.project.CGRS.service;

import com.project.CGRS.Model.*;
import com.project.CGRS.Repository.*;
import com.project.CGRS.dto.GrievanceDto;
import com.project.CGRS.dto.SubmitGrievanceRequest;
import com.project.CGRS.dto.UpdateGrievanceRequest;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;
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
    // SUBMIT GRIEVANCE (TEXT + FILES)
    // ------------------------------------------------------
    public GrievanceDto submitGrievance(
            SubmitGrievanceRequest request,
            MultipartFile[] files,
            String citizenEmail
    ) {

        User user = userRepository.findByEmail(citizenEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Citizen citizen = citizenRepository.findByUser(user)
                .orElseThrow(() -> new RuntimeException("Citizen profile not found"));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        Grievance grievance = new Grievance();
        grievance.setTrackingId(generateTrackingId());
        grievance.setCitizen(citizen); // ✅ FIXED
        grievance.setCategory(category);
        grievance.setDescription(request.getDescription());
        grievance.setLatitude(request.getLatitude());
        grievance.setLongitude(request.getLongitude());
        grievance.setStatus(GrievanceStatus.OPEN);
        grievance.setPriority(GrievancePriority.valueOf(request.getPriority()));

        Grievance saved = grievanceRepository.save(grievance);

        // Save attachments
        if (files != null && files.length > 0) {
            for (MultipartFile file : files) {
                saveAttachment(file, saved);
            }
        }

        autoAssignGrievance(saved);
        return mapToGrievanceDto(saved);
    }

    // ------------------------------------------------------
    // AUTO ASSIGN AUTHORITY
    // ------------------------------------------------------
    private void autoAssignGrievance(Grievance grievance) {

        List<Authority> authorities = authorityRepository.findAll().stream()
                .filter(a -> a.getAssignedCategories().contains(grievance.getCategory()))
                .collect(Collectors.toList());

        if (!authorities.isEmpty()) {
            Authority authority = authorities.stream()
                    .min(Comparator.comparingLong(a ->
                            grievanceRepository.countByAssignedToAndStatus(
                                    a, GrievanceStatus.IN_PROGRESS)))
                    .orElse(authorities.get(0));

            grievance.setAssignedTo(authority);
            grievance.setStatus(GrievanceStatus.ASSIGNED);
            grievanceRepository.save(grievance);
        }
    }

    // ------------------------------------------------------
    // UPDATE GRIEVANCE STATUS
    // ------------------------------------------------------
    public GrievanceDto updateGrievanceStatus(
            Long grievanceId,
            UpdateGrievanceRequest request,
            String userEmail
    ) {

        Grievance grievance = grievanceRepository.findById(grievanceId)
                .orElseThrow(() -> new RuntimeException("Grievance not found"));

        GrievanceStatus newStatus =
                GrievanceStatus.valueOf(request.getStatus().toUpperCase());

        grievance.setStatus(newStatus);

        if (newStatus == GrievanceStatus.RESOLVED) {
            grievance.setResolvedAt(LocalDateTime.now());
        }

        Grievance updated = grievanceRepository.save(grievance);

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
    // GET GRIEVANCES BY STATUS
    // ------------------------------------------------------
    public List<GrievanceDto> getGrievancesByStatus(GrievanceStatus status) {

        return grievanceRepository.findByStatus(status).stream()
                .map(this::mapToGrievanceDto)
                .collect(Collectors.toList());
    }

    // ------------------------------------------------------
    // GET BY TRACKING ID
    // ------------------------------------------------------
    public GrievanceDto getGrievanceByTrackingId(String trackingId) {

        Grievance grievance = grievanceRepository.findByTrackingId(trackingId)
                .orElseThrow(() -> new RuntimeException("Grievance not found"));

        return mapToGrievanceDto(grievance);
    }

    // ------------------------------------------------------
    // GET MY GRIEVANCES
    // ------------------------------------------------------
    public List<GrievanceDto> getMyGrievances(String citizenEmail) {
        User user = userRepository.findByEmail(citizenEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Citizen citizen = citizenRepository.findByUser(user)
                .orElseThrow(() -> new RuntimeException("Citizen profile not found"));

        return grievanceRepository.findByCitizen(citizen).stream()
                .map(this::mapToGrievanceDto)
                .sorted(Comparator.comparing(GrievanceDto::getCreatedAt).reversed()) // Newest first
                .collect(Collectors.toList());
    }

    // ------------------------------------------------------
    // TRACKING ID GENERATOR
    // ------------------------------------------------------
    private String generateTrackingId() {
        return "CGRS-" + System.currentTimeMillis() + "-"
                + (int) (Math.random() * 9000 + 1000);
    }

    // ------------------------------------------------------
    // SAVE ATTACHMENT
    // ------------------------------------------------------
    private void saveAttachment(MultipartFile file, Grievance grievance) {

        try {
            String uploadDir = "uploads/grievances/" + grievance.getTrackingId();
            Files.createDirectories(Paths.get(uploadDir));

            String filePath = uploadDir + "/"
                    + UUID.randomUUID() + "_" + file.getOriginalFilename();

            Files.copy(file.getInputStream(), Paths.get(filePath));

            Attachment attachment = new Attachment();
            attachment.setGrievance(grievance);
            attachment.setFilePath(filePath);
            attachment.setFileName(file.getOriginalFilename());
            attachment.setFileType(file.getContentType());
            attachment.setFileSize(file.getSize());

            attachmentRepository.save(attachment);

        } catch (IOException e) {
            throw new RuntimeException("File upload failed", e);
        }
    }
    // MANUAL ASSIGN (Admin)
    // ------------------------------------------------------
    public GrievanceDto assignGrievance(Long grievanceId, Long authorityId) {
        Grievance grievance = grievanceRepository.findById(grievanceId)
                .orElseThrow(() -> new RuntimeException("Grievance not found"));

        Authority authority = authorityRepository.findById(authorityId)
                .orElseThrow(() -> new RuntimeException("Authority not found"));

        grievance.setAssignedTo(authority);
        grievance.setStatus(GrievanceStatus.ASSIGNED);
        
        Grievance saved = grievanceRepository.save(grievance);
        return mapToGrievanceDto(saved);
    }

    // ------------------------------------------------------
    // DTO MAPPER
    // ------------------------------------------------------
    private GrievanceDto mapToGrievanceDto(Grievance grievance) {

        String citizenName =
                grievance.getCitizen() != null &&
                        grievance.getCitizen().getUser() != null
                        ? grievance.getCitizen().getUser().getFullName()
                        : null;

        String assignedTo =
                grievance.getAssignedTo() != null &&
                        grievance.getAssignedTo().getUser() != null
                        ? grievance.getAssignedTo().getUser().getFullName()
                        : "Unassigned";

        return new GrievanceDto(
                grievance.getGrievanceId(),
                grievance.getTrackingId(),
                grievance.getDescription(),
                grievance.getStatus().toString(),
                grievance.getPriority() != null
                        ? grievance.getPriority().toString()
                        : null,
                grievance.getLatitude(),
                grievance.getLongitude(),
                grievance.getCategory() != null
                        ? grievance.getCategory().getCategoryName()
                        : null,
                citizenName,
                assignedTo,
                grievance.getCreatedAt(),
                grievance.getResolvedAt(),
                grievance.getAttachments() != null
                        ? grievance.getAttachments().stream()
                        .map(a -> "/" + a.getFilePath()) // Use stored path directly with leading slash
                        .collect(Collectors.toList())
                        : List.of()
        );
    }
}