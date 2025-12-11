package com.project.CGRS.Repository;

import com.project.CGRS.Model.Authority;
import com.project.CGRS.Model.Feedback;
import com.project.CGRS.Model.Grievance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;


@Repository
public interface FeedbackRepository extends JpaRepository<Feedback, Long> {

    Optional<Feedback> findByGrievance(Grievance grievance);

    List<Feedback> findByGrievanceAssignedTo(Authority authority);

    // Optional:
    // Page<Feedback> findByGrievanceAssignedTo(Authority authority, Pageable pageable);
}

