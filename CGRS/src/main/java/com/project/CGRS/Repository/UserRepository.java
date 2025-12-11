package com.project.CGRS.Repository;

import com.project.CGRS.Model.User;
import com.project.CGRS.Model.UserRole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    Optional<User> findByPhone(String phone);

    List<User> findByRole(UserRole role);

    // Optional:
    // Optional<User> findByEmailIgnoreCase(String email);
    // boolean existsByEmail(String email);
    // boolean existsByPhone(String phone);
}


