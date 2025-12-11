package com.project.CGRS.service;

import com.project.CGRS.Model.*;
import com.project.CGRS.Repository.*;
import com.project.CGRS.dto.GrievanceDto;
import com.project.CGRS.dto.SubmitGrievanceRequest;
import com.project.CGRS.dto.UpdateGrievanceRequest;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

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
    private CategoryRepository categoryRepository;

    @Autowired
    private AuthorityRepository authorityRepository;

    @Autowired
    private StatusUpdateRepository statusUpdateRepository;

    @Autowired
    private AttachmentRepository attachmentRepository;

    public GrievanceDto submitGrievance(SubmitGrievanceRequest request, String citizenEmail){
        User citizen  = userRepository.findByEmail(citizenEmail)
                .orElseThrow(()-> new RuntimeException("User not found"));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(()-> new RuntimeException(("Category not found")));

        Grievance grievance = new Grievance();
        grievance.setTrackingId(generateTrackingId());
        grievance.setCitizen(citizen);
        grievance.setCategory(category);
        grievance.setDescription(request.getDescription());
        grievance.setLatitude(request.getLatitude());
        grievance.setStatus(GrievanceStatus.OPEN);
        grievance.setPriority(GrievancePriority.valueOf(request.getPriority()));

        Grievance saved = grievanceRepository.save(grievance);

        // Auto assign to appropriate authority
        autoAssignGrievance(saved);

        return mapToGrievanceDto(saved);
    }

    public void autoAssignGrievance(Grievance grievance){
        List<Authority> authorities = authorityRepository.findAll().stream()
                .filter(a->a.getAssignedCategories().contains(grievance.getCategory()))
                .collect(Collectors.toList());

        if(!authorities.isEmpty()){

            // Assign to authority with least pending grievances

            Authority authority = authorities.stream()
                    .min(Comparator.comparingLong(a -> grievanceRepository.countByAssignedToAndStatus(a,GrievanceStatus.IN_PROGRESS)))
                    .orElse(authorities.get(0));

            grievance.setAssignedTo(authority);
            grievance.setStatus(GrievanceStatus.ASSIGNED);
            grievanceRepository.save(grievance);
        }
    }

    public GrievanceDto updateGrievanceStatus(Long grievanceId, UpdateGrievanceRequest request, String userEmail) {
        Grievance grievance = grievanceRepository.findById(grievanceId)
                .orElseThrow(() -> new RuntimeException("Grievance not found"));

        GrievanceStatus newStatus = GrievanceStatus.valueOf(request.getStatus());
        grievance.setStatus(newStatus);

        if ("RESOLVED".equals(request.getStatus())) {
            grievance.setResolvedAt(java.time.LocalDateTime.now());
        }

        Grievance updated = grievanceRepository.save(grievance);

        // Create status update record

        StatusUpdate statusUpdate = new StatusUpdate();
        statusUpdate.setGrievance(updated);
        statusUpdate.setStatus(newStatus);
        statusUpdate.setComments(request.getComments());
        statusUpdate.setUpdatedBy(userEmail);
        statusUpdateRepository.save(statusUpdate);

        return mapToGrievanceDto(updated);
    }

    public List<GrievanceDto> getGrievanceByStatus(GrievanceStatus status){
        return grievanceRepository.findByStatus(status).stream()
                .map(this::mapToGrievanceDto)
                .collect(Collectors.toList());
    }

    public GrievanceDto getGrievanceByTrackingId(String trackingId){
        Grievance grievance = grievanceRepository.findByTrackingId(trackingId)
                .orElseThrow(()->new RuntimeException("Grievance not found"));
            return mapToGrievanceDto(grievance);
    }

    private GrievanceDto mapToGrievanceDto(Grievance grievance){
        return new GrievanceDto(
                grievance.getGrievanceId(),
                grievance.getTrackingId(),
                grievance.getDescription(),
                grievance.getStatus().toString(),
                grievance.getPriority().toString(),
                grievance.getLatitude(),
                grievance.getLongitude(),
                grievance.getCategory().getCategoryName(),
                grievance.getCitizen().getFullName(),
                grievance.getAssignedTo() != null
                        ? grievance.getAssignedTo().getUser().getFullName()
                        : "Unassigned",
                grievance.getCreatedAt(),
                grievance.getResolvedAt()
        );
    }

    private String generateTrackingId(){
        return "CGRS-" + System.CurrentTimeMillis() + '-' + (int)(Math.random() * 10000);
    }

}
