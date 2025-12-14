package com.project.CGRS.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class GrievanceDto {

    private Long grievanceId;
    private String trackingId;
    private String description;
    private String status;
    private String priority;

    private Double latitude;
    private Double longitude;

    private String category;
    private String citizenName;
    private String assignedAuthority;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime resolvedAt;

    private java.util.List<String> imageUrls;
}
