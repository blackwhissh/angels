package com.ibsu.item_service.dto;

import jakarta.validation.constraints.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.Optional;

public record UpdateItemDTO (
        @NotNull(message = "Item ID is required")
        @Positive(message = "Item ID must be positive")
        Long id,
        
        Optional<@Size(max = 200, message = "Title in English must not exceed 200 characters")
                String> titleEn,
        
        Optional<@Size(max = 200, message = "Title in Georgian must not exceed 200 characters")
                String> titleKa,
        
        Optional<@Size(max = 1000, message = "Description in English must not exceed 1000 characters")
                String> descriptionEn,
        
        Optional<@Size(max = 1000, message = "Description in Georgian must not exceed 1000 characters")
                String> descriptionKa,
        
        Optional<@Positive(message = "Price must be positive")
                @DecimalMax(value = "999999.99", message = "Price must not exceed 999,999.99")
                Double> price,
        
        Optional<@Size(max = 100, message = "Artist name in English must not exceed 100 characters")
                String> artistEn,
        
        Optional<@Size(max = 100, message = "Artist name in Georgian must not exceed 100 characters")
                String> artistKa,
        
        Optional<@Size(max = 50, message = "Size must not exceed 50 characters")
                String> size,
        
        Optional<@Size(max = 50, message = "Medium must not exceed 50 characters")
                String> medium,
        
        Optional<MultipartFile> imageFile,
        
        Optional<@Past(message = "Painted date must be in the past")
                LocalDate> paintedDate
) {

}
