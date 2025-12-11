package com.project.CGRS.Repository;

import com.project.CGRS.Model.Attachment;
import com.project.CGRS.Model.Grievance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AttachmentRepository extends JpaRepository<Attachment, Long> {
    List<Attachment> findByGrievance(Grievance grievance);
}
