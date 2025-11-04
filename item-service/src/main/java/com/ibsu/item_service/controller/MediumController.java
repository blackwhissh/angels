package com.ibsu.item_service.controller;

import com.ibsu.item_service.dto.CreateMediumDTO;
import com.ibsu.item_service.model.Medium;
import com.ibsu.item_service.repository.MediumRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/item")
public class MediumController {
    private final MediumRepository mediumRepository;

    public MediumController(MediumRepository mediumRepository) {
        this.mediumRepository = mediumRepository;
    }

    @GetMapping("/admin/mediums")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<List<Medium>> listAllMediums() {
        return ResponseEntity.ok(mediumRepository.findAll());
    }

    @PostMapping("/admin/mediums")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Medium> createMedium(@Valid @RequestBody CreateMediumDTO dto) {
        Medium m = new Medium();
        m.setName(dto.getName());
        m.setActive(dto.getActive() != null ? dto.getActive() : true);
        return ResponseEntity.ok(mediumRepository.save(m));
    }

    @PatchMapping("/admin/mediums/{id}/active")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Medium> setActive(@PathVariable Long id, @RequestParam boolean active) {
        Medium m = mediumRepository.findById(id).orElseThrow();
        m.setActive(active);
        return ResponseEntity.ok(mediumRepository.save(m));
    }
}


