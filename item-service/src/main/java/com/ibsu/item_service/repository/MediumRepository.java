package com.ibsu.item_service.repository;

import com.ibsu.item_service.model.Medium;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface MediumRepository extends JpaRepository<Medium, Long> {
    @Query("select m.name from Medium m where m.active = true order by m.name asc")
    List<String> findAllActiveNames();
}


