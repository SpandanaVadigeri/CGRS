package com.project.CGRS.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AuthorityDto {
    private Long authorityId;
    private Long userId;
    private String fullName;
    private String email;
    private String department;
    private String designation;
}
