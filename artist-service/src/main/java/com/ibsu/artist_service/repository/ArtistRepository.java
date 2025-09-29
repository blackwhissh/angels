package com.ibsu.artist_service.repository;


import com.ibsu.artist_service.model.Artist;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ArtistRepository extends JpaRepository<Artist, Long> {
    boolean existsByArtistNameEnIgnoreCase(String artistName);
}
