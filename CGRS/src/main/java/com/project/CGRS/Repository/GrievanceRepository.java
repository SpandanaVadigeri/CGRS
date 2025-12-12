package com.project.CGRS.Repository;

import com.project.CGRS.Model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface GrievanceRepository extends JpaRepository<Grievance, Long> {

    Optional<Grievance> findByTrackingId(String trackingId);

    List<Grievance> findByCitizen(User citizen);

    List<Grievance> findByAssignedTo(Authority authority);

    List<Grievance> findByStatus(GrievanceStatus status);

    List<Grievance> findByCategory(Category category);
    // List<Grievance> findByAssignedTo(Authority authority);

    long countByAssignedTo(Authority authority);
    //long countByAssignedToAndStatus(Authority authority, GrievanceStatus status);
    long countByStatus(GrievanceStatus status);

    long countByAssignedToAndStatus(Authority authority, GrievanceStatus status);
}

