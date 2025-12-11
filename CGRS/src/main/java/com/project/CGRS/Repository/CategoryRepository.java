package com.project.CGRS.Repository;

import com.project.CGRS.Model.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {

    Optional<Category> findByCategoryName(String name);

    // Optional:
    // Optional<Category> findByCategoryNameIgnoreCase(String name);
    // boolean existsByCategoryName(String name);
}

