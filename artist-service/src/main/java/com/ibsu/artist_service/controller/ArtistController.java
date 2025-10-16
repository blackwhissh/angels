package com.ibsu.artist_service.controller;

import com.ibsu.artist_service.dto.AddArtistDTO;
import com.ibsu.artist_service.dto.UpdateArtistDTO;
import com.ibsu.artist_service.service.ArtistService;
import com.ibsu.artist_service.utils.ArtistToPreview;
import com.ibsu.common.dto.ArtistPreviewDTO;

import com.ibsu.artist_service.model.Artist;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/artist")
public class ArtistController {
    private final ArtistService artistService;

    public ArtistController(ArtistService artistService) {
        this.artistService = artistService;
    }

    @GetMapping("/get/{artistId}")
    public ResponseEntity<Artist> getArtist(@PathVariable Long artistId) {
        return ResponseEntity.ok(artistService.getArtistById(artistId));
    }

    @GetMapping("/get-all")
    public ResponseEntity<Page<ArtistPreviewDTO>> getAllArtists(
            @PageableDefault(page = 0, size = 9, sort = "created", direction = Sort.Direction.DESC)
            Pageable pageable
    ) {
        return ResponseEntity.ok(
                artistService.getAllArtists(pageable)
        );
    }

    @GetMapping("/exists")
    public boolean checkArtistExists(@RequestParam String artistName) {
        return artistService.checkArtistExists(artistName);
    }


    @DeleteMapping("/admin/delete-artists")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> deleteItems(@RequestBody List<Long> artistIds) {
        artistService.deleteArtists(artistIds);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/admin/delete")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> deleteItem(@RequestParam Long artistId) {
        artistService.deleteArtist(artistId);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping(value = "/admin/update", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Artist> updateItem(@RequestParam("artistId") Long artistId, @ModelAttribute UpdateArtistDTO updateArtistDTO) {
        return ResponseEntity.ok(artistService.updateArtistById(
                artistId,
                updateArtistDTO
        ));
    }

    @PostMapping(value = "/admin/add", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<ArtistPreviewDTO> addArtist(@ModelAttribute AddArtistDTO addArtistDTO) {
        Artist saved = artistService.addArtist(addArtistDTO);
        return ResponseEntity.ok(ArtistToPreview.artistToPreview(saved));
    }

    @GetMapping("/admin/check")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> checkAdminStatus() {
        // If this endpoint is accessible, user is admin
        return ResponseEntity.ok("Admin access confirmed for artist service");
    }
}
