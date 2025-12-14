package com.project.CGRS.service;

import com.project.CGRS.Model.*;
import com.project.CGRS.Repository.*;
import com.project.CGRS.dto.GrievanceDto;
import com.project.CGRS.dto.UpdateGrievanceRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import jakarta.transaction.Transactional;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class AuthorityService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AuthorityRepository authorityRepository;

    @Autowired
    private GrievanceRepository grievanceRepository;

    @Autowired
    private StatusUpdateRepository statusUpdateRepository;

    // 1. Get grievances assigned to authority
    public List<GrievanceDto> getAssignedGrievances(String authorityEmail) {

        User user = userRepository.findByEmail(authorityEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Authority authority = authorityRepository.findByUser(user)
                .orElseThrow(() -> new RuntimeException("Authority not found"));

        List<Grievance> grievances = grievanceRepository.findByAssignedTo(authority);

        return grievances.stream()
                .map(g -> new GrievanceDto(
                        g.getGrievanceId(),
                        g.getTrackingId(),
                        g.getDescription(),
                        g.getStatus().toString(),
                        g.getPriority() != null ? g.getPriority().toString() : null,
                        g.getLatitude(),
                        g.getLongitude(),
                        g.getCategory() != null ? g.getCategory().getCategoryName() : null,
                        g.getCitizen() != null ? g.getCitizen().getUser().getFullName() : null,
                        authority.getUser().getFullName(),
                        g.getCreatedAt(),
                        g.getResolvedAt(),
                        g.getAttachments() != null
                                ? g.getAttachments().stream()
                                .map(a -> "/" + a.getFilePath())
                                .collect(Collectors.toList())
                                : List.of()
                )).collect(Collectors.toList());
    }

    // 2. Update grievance status
    public GrievanceDto updateStatus(Long grievanceId, UpdateGrievanceRequest request, String authorityEmail) {

        Grievance grievance = grievanceRepository.findById(grievanceId)
                .orElseThrow(() -> new RuntimeException("Grievance not found"));

        GrievanceStatus newStatus = GrievanceStatus.valueOf(request.getStatus());
        grievance.setStatus(newStatus);

        if (newStatus == GrievanceStatus.RESOLVED) {
            grievance.setResolvedAt(LocalDateTime.now());
        }

        grievanceRepository.save(grievance);

        // Save status update history
        StatusUpdate update = new StatusUpdate();
        update.setGrievance(grievance);
        update.setComments(request.getComments());
        update.setStatus(newStatus);
        update.setUpdatedBy(authorityEmail);
        update.setUpdatedAt(LocalDateTime.now());
        statusUpdateRepository.save(update);

        return new GrievanceDto(
                grievance.getGrievanceId(),
                grievance.getTrackingId(),
                grievance.getDescription(),
                grievance.getStatus().toString(),
                grievance.getPriority() != null ? grievance.getPriority().toString() : null,
                grievance.getLatitude(),
                grievance.getLongitude(),
                grievance.getCategory() != null ? grievance.getCategory().getCategoryName() : null,
                grievance.getCitizen() != null ? grievance.getCitizen().getUser().getFullName() : null,
                grievance.getAssignedTo() != null ? grievance.getAssignedTo().getUser().getFullName() : null,
                grievance.getCreatedAt(),
                grievance.getResolvedAt(),
                grievance.getAttachments() != null
                        ? grievance.getAttachments().stream()
                        .map(a -> "/" + a.getFilePath())
                        .collect(Collectors.toList())
                        : List.of()
        );
    }

    // 3. Analytics for this authority only
    public Map<String, Object> getAuthorityAnalytics(String authorityEmail) {

        User user = userRepository.findByEmail(authorityEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Authority authority = authorityRepository.findByUser(user)
                .orElseThrow(() -> new RuntimeException("Authority not found"));

        long totalAssigned = grievanceRepository.countByAssignedTo(authority);
        long resolved = grievanceRepository.countByAssignedToAndStatus(authority, GrievanceStatus.RESOLVED);
        long inProgress = grievanceRepository.countByAssignedToAndStatus(authority, GrievanceStatus.IN_PROGRESS);
        long pending = grievanceRepository.countByAssignedToAndStatus(authority, GrievanceStatus.ASSIGNED);

        Map<String, Object> data = new LinkedHashMap<>();
        data.put("totalAssigned", totalAssigned);
        data.put("resolved", resolved);
        data.put("inProgress", inProgress);
        data.put("pending", pending);

        return data;
    }
}