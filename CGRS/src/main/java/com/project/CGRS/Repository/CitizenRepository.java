package com.project.CGRS.Repository;

import com.project.CGRS.Model.Citizen;
import com.project.CGRS.Model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CitizenRepository extends JpaRepository<Citizen, Long> {
    Optional<Citizen> findByUser(User user);
}
