package com.project.CGRS.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateGrievanceRequest {

    @NotBlank(message = "Status is required")
    @Pattern(
            regexp = "OPEN|ASSIGNED|IN_PROGRESS|RESOLVED|CLOSED",
            message = "Invalid grievance status"
    )
    private String status;

    @Size(max = 500, message = "Comments must not exceed 500 characters")
    private String comments;

    @Pattern(
            regexp = "LOW|MEDIUM|HIGH|CRITICAL",
            message = "Priority must be LOW, MEDIUM, HIGH, or CRITICAL"
    )
    private String priority;
}
