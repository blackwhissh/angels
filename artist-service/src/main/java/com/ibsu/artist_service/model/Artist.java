package com.ibsu.artist_service.model;

import com.ibsu.common.enums.ArtistType;
import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "artist")
public class Artist {
    @Id
    @SequenceGenerator(name = "artist_id_seq", sequenceName = "artist_id_seq", allocationSize = 1)
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "artist_id_seq")
    private Long artistId;
    
    @Column(name = "artist_name_en", length = 500)
    private String artistNameEn;
    
    @Column(name = "artist_name_ka", length = 500)
    private String artistNameKa;
    
    @Lob
    @Column(name = "artist_bio_en", columnDefinition = "TEXT")
    private String artistBioEn;
    
    @Lob
    @Column(name = "artist_bio_ka", columnDefinition = "TEXT")
    private String artistBioKa;
    
    @Column(name = "image_url", length = 2000)
    private String imageUrl;
    
    @Column(name = "cloudinary_public_id", length = 500)
    private String cloudinaryPublicId;
    
    private LocalDateTime created;
    private LocalDateTime updated;
    @ElementCollection(targetClass = ArtistType.class, fetch = FetchType.EAGER)
    @Enumerated(EnumType.STRING)
    @CollectionTable(name = "artist_types", joinColumns = @JoinColumn(name = "artist_id"))
    @Column(name = "type")
    private Set<ArtistType> artistTypes = new HashSet<>();

    public Set<ArtistType> getArtistTypes() {
        return artistTypes;
    }

    public void setArtistTypes(Set<ArtistType> artistTypes) {
        this.artistTypes = artistTypes;
    }

    public Artist(String artistNameEn, String artistNameKa, String artistBioEn,
                  String artistBioKa, String imageUrl) {
        this.artistNameEn = artistNameEn;
        this.artistNameKa = artistNameKa;
        this.artistBioEn = artistBioEn;
        this.artistBioKa = artistBioKa;
        this.imageUrl = imageUrl;
        this.created = LocalDateTime.now();
    }

    public Artist() {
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

    public String getCloudinaryPublicId() {
        return cloudinaryPublicId;
    }

    public void setCloudinaryPublicId(String cloudinaryPublicId) {
        this.cloudinaryPublicId = cloudinaryPublicId;
    }

    public LocalDateTime getCreated() {
        return created;
    }

    public void setCreated(LocalDateTime created) {
        this.created = created;
    }

    public LocalDateTime getUpdated() {
        return updated;
    }

    public void setUpdated(LocalDateTime updated) {
        this.updated = updated;
    }
}
