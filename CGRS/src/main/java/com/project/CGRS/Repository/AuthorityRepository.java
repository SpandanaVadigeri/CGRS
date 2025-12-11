package com.project.CGRS.Repository;

import com.project.CGRS.Model.Authority;
import com.project.CGRS.Model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AuthorityRepository extends JpaRepository<Authority, Long> {

    Optional<Authority> findByUser(User user);

    List<Authority> findByDepartment(String department);

    // Optional:
    // List<Authority> findByDepartmentIgnoreCase(String department);
}

