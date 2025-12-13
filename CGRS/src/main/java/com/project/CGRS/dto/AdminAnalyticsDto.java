package com.project.CGRS.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AdminAnalyticsDto {
    private long totalGrievances;
    private Map<String, Long> byStatus;     // e.g. {"OPEN":12,"RESOLVED":5}
    private Map<String, Long> byCategory;   // e.g. {"Pothole":7,"Streetlight":10}
    private Map<String, Long> monthlyTrend; // yyyy-MM -> count
}