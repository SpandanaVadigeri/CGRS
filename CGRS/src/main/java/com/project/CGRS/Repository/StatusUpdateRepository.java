package com.project.CGRS.Repository;

import com.project.CGRS.Model.Grievance;
import com.project.CGRS.Model.StatusUpdate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StatusUpdateRepository extends JpaRepository<StatusUpdate, Long> {

    List<StatusUpdate> findByGrievance(Grievance grievance);

    // Optional:
    // List<StatusUpdate> findByGrievanceOrderByUpdatedAtDesc(Grievance grievance);
}

