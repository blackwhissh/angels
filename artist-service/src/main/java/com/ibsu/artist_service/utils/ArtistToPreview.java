package com.ibsu.artist_service.utils;

import com.ibsu.artist_service.model.Artist;
import com.ibsu.common.dto.ArtistPreviewDTO;

public class ArtistToPreview {
    public static ArtistPreviewDTO artistToPreview(Artist artist) {
        return new ArtistPreviewDTO(
          artist.getArtistId(),
          artist.getArtistNameEn(),
          artist.getArtistNameKa(),
          artist.getArtistBioEn(),
          artist.getArtistBioKa(),
          artist.getImageUrl(), artist.getArtistTypes()
        );
    }
}
