package com.ibsu.artist_service.dto;

import com.ibsu.common.enums.ArtistType;
import jakarta.validation.constraints.Size;
import org.springframework.web.multipart.MultipartFile;

import java.util.Optional;
import java.util.Set;

public record UpdateArtistDTO(
        Optional<@Size(max = 100, message = "Artist name in English must not exceed 100 characters")
                String> artistNameEn,
        Optional<@Size(max = 100, message = "Artist name in Georgian must not exceed 100 characters")
                String> artistNameKa,
        Optional<@Size(max = 1000, message = "Artist bio in English must not exceed 1000 characters")
                String> artistBioEn,
        Optional<@Size(max = 1000, message = "Artist bio in Georgian must not exceed 1000 characters")
                String> artistBioKa,
        Optional<MultipartFile> imageFile,
        Optional<Set<ArtistType>> artistTypes
) {}
