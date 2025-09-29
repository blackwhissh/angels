package com.ibsu.artist_service.dto;

import com.ibsu.common.enums.ArtistType;
import org.springframework.web.multipart.MultipartFile;

import java.util.Optional;
import java.util.Set;

public record UpdateArtistDTO(
        Optional<String> artistNameEn,
        Optional<String> artistNameKa,
        Optional<String> artistBioEn,
        Optional<String> artistBioKa,
        Optional<MultipartFile> imageFile,
        Optional<Set<ArtistType>> artistTypes
) {}
