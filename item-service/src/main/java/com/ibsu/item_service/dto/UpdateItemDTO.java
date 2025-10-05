package com.ibsu.item_service.dto;

import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.Optional;

public record UpdateItemDTO (Long id, Optional<String> titleEn, Optional<String> titleKa, Optional<String> descriptionEn, Optional<String> descriptionKa, Optional<Double> price,
                             Optional<String> artistEn, Optional<String> artistKa, Optional<String> size, Optional<String> medium,
                             Optional<MultipartFile> imageFile, Optional<LocalDate> paintedDate) {

}
