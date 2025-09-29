package com.ibsu.artist_service.dto;

import com.ibsu.common.enums.ArtistType;
import org.springframework.web.multipart.MultipartFile;

import java.util.Set;

public class AddArtistDTO {

    private String artistNameEn;
    private String artistNameKa;

    private String artistBioEn;
    private String artistBioKa;

    private Set<ArtistType> artistTypes; // multiple types: PAINTER, SCULPTOR

    private MultipartFile imageFile;

    // Constructors
    public AddArtistDTO() {}

    public AddArtistDTO(String artistNameEn, String artistNameKa,
                        String artistBioEn, String artistBioKa,
                        Set<ArtistType> artistTypes,
                        MultipartFile imageFile) {
        this.artistNameEn = artistNameEn;
        this.artistNameKa = artistNameKa;
        this.artistBioEn = artistBioEn;
        this.artistBioKa = artistBioKa;
        this.artistTypes = artistTypes;
        this.imageFile = imageFile;
    }

    // Getters and Setters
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

    public Set<ArtistType> getArtistTypes() {
        return artistTypes;
    }

    public void setArtistTypes(Set<ArtistType> artistTypes) {
        this.artistTypes = artistTypes;
    }

    public MultipartFile getImageFile() {
        return imageFile;
    }

    public void setImageFile(MultipartFile imageFile) {
        this.imageFile = imageFile;
    }
}
