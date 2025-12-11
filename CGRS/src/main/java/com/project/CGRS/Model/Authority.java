package com.project.CGRS.Model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.Set;

@Entity
@Table(name = "authorities")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Authority {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long authorityId;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(nullable = false)
    private String department;

    @Column(nullable = false)
    private String designation;

    private String areaOfResponsibility;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "authority_categories",
            joinColumns = @JoinColumn(name = "authority_id"),
            inverseJoinColumns = @JoinColumn(name = "category_id")
    )
    private Set<Category> assignedCategories;

    @OneToMany(mappedBy = "assignedTo", fetch = FetchType.LAZY)
    private Set<Grievance> assignedGrievances;
}
