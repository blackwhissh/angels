package com.ibsu.common.dto;

import com.ibsu.common.enums.ArtistType;

import java.util.Set;

public class ArtistPreviewDTO {
    private Long artistId;
    private String artistNameEn;
    private String artistNameKa;
    private String artistBioEn;
    private String artistBioKa;
    private String imageUrl;
    private Set<ArtistType> artistTypes;

    public ArtistPreviewDTO(Long artistId, String artistNameEn, String artistNameKa, String artistBioEn, String artistBioKa, String imageUrl, Set<ArtistType> artistTypes) {
        this.artistId = artistId;
        this.artistNameEn = artistNameEn;
        this.artistNameKa = artistNameKa;
        this.artistBioEn = artistBioEn;
        this.artistBioKa = artistBioKa;
        this.imageUrl = imageUrl;
        this.artistTypes = artistTypes;
    }

    public Long getArtistId() {
        return artistId;
    }

    public void setArtistId(Long artistId) {
        this.artistId = artistId;
    }

    public String getArtistNameEn() {
        return artistNameEn;
    }

    public void setArtistNameEn(String artistNameEn) {
        this.artistNameEn = artistNameEn;
    }

    public String getArtistNameKa() {
        return artistNameKa;
    }

    public void setArtistNameKa(String artistNameKa) {
        this.artistNameKa = artistNameKa;
    }

    public String getArtistBioEn() {
        return artistBioEn;
    }

    public void setArtistBioEn(String artistBioEn) {
        this.artistBioEn = artistBioEn;
    }

    public String getArtistBioKa() {
        return artistBioKa;
    }

    public void setArtistBioKa(String artistBioKa) {
        this.artistBioKa = artistBioKa;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public Set<ArtistType> getArtistTypes() {
        return artistTypes;
    }

    public void setArtistTypes(Set<ArtistType> artistTypes) {
        this.artistTypes = artistTypes;
    }
}
