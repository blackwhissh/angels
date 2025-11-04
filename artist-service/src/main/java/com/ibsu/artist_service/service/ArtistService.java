package com.ibsu.artist_service.service;

import com.ibsu.artist_service.dto.AddArtistDTO;
import com.ibsu.artist_service.dto.UpdateArtistDTO;
import com.ibsu.artist_service.kafka.ArtistEventProducer;
import com.ibsu.artist_service.model.Artist;
import com.ibsu.artist_service.repository.ArtistRepository;
import com.ibsu.artist_service.utils.ArtistToPreview;
import com.ibsu.common.dto.ArtistPreviewDTO;
import com.ibsu.common.event.ArtistDeletedEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class ArtistService {
    private static final Logger LOGGER = LoggerFactory.getLogger(ArtistService.class);
    private final ArtistRepository artistRepository;
    private final CloudinaryService cloudinaryService;
    private final ArtistEventProducer artistEventProducer;

    public ArtistService(ArtistRepository artistRepository, CloudinaryService cloudinaryService, ArtistEventProducer artistEventProducer) {
        this.artistRepository = artistRepository;
        this.cloudinaryService = cloudinaryService;
        this.artistEventProducer = artistEventProducer;
    }

    public Artist getArtistById(Long artistId) {
        LOGGER.info("Getting artist by id {}", artistId);
        return artistRepository.findById(artistId).orElseThrow();
    }

    public Page<ArtistPreviewDTO> getAllArtists(Pageable pageable) {
        LOGGER.info("Getting all artists");
        return artistRepository.findAll(pageable).map(ArtistToPreview::artistToPreview);
    }

    @Transactional
    public void deleteArtists(List<Long> artistIds) {
        LOGGER.info("Deleting Artists: {}", artistIds);

        List<Artist> artists = artistRepository.findAllById(artistIds);

        artistRepository.deleteAll(artists);
        LOGGER.info("Deleted {} artists from DB", artists.size());

        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                for (Artist artist : artists) {
                    String publicId = artist.getCloudinaryPublicId();
                    if (publicId != null && !publicId.isBlank()) {
                        try {
                            cloudinaryService.deleteImage(publicId);
                            LOGGER.info("Deleted Cloudinary image: {}", publicId);
                        } catch (Exception e) {
                            LOGGER.error("Failed to delete Cloudinary image for artist {}: {}", artist.getArtistId(), e.getMessage());
                        }
                    }
                }
            }
        });
    }

    @Transactional
    public void deleteArtist(Long artistId) {
        LOGGER.info("Deleting artist {}", artistId);
        Artist artist = artistRepository.findById(artistId).orElseThrow(IllegalArgumentException::new);

        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                    String publicId = artist.getCloudinaryPublicId();
                    if (publicId != null && !publicId.isBlank()) {
                        try {
                            cloudinaryService.deleteImage(publicId);
                            LOGGER.info("Deleted Cloudinary image: {}", publicId);
                        } catch (Exception e) {
                            LOGGER.error("Failed to delete Cloudinary image for artist {}: {}", artist.getArtistId(), e.getMessage());
                        }
                    }
            }
        });

        artistEventProducer.sendArtistDeletedEvent(new ArtistDeletedEvent(artistId));
        artistRepository.delete(artist);
    }

    @Transactional
    public Artist updateArtistById(Long artistId, UpdateArtistDTO dto) {
        LOGGER.info("Updating artist {}", artistId);
        Artist artist = artistRepository.findById(artistId).orElseThrow();

        dto.artistNameEn().ifPresent(artist::setArtistNameEn);
        dto.artistNameKa().ifPresent(artist::setArtistNameKa);
        dto.artistBioEn().ifPresent(artist::setArtistBioEn);
        dto.artistBioKa().ifPresent(artist::setArtistBioKa);

        dto.imageFile().ifPresent(file -> {
            Map<String, String> imageInfo = cloudinaryService.uploadImage(file, artist.getArtistNameEn());
            artist.setCloudinaryPublicId(imageInfo.get("public_id"));
            artist.setImageUrl(imageInfo.get("url"));
        });

        dto.artistTypes().ifPresent(artist::setArtistTypes);

        artist.setUpdated(LocalDateTime.now());
        return artistRepository.save(artist);
    }

    @Transactional
    public Artist addArtist(AddArtistDTO dto) {
        LOGGER.info("Adding artist {}", dto.getArtistNameEn());

        Map<String, String> imageInfo = cloudinaryService.uploadImage(dto.getImageFile(), dto.getArtistNameEn());
        String publicId = imageInfo.get("public_id");
        String imageUrl = imageInfo.get("url");

        Artist artist = new Artist(
                dto.getArtistNameEn(),
                dto.getArtistNameKa(),
                dto.getArtistBioEn(),
                dto.getArtistBioKa(),
                imageUrl
        );
        artist.setCloudinaryPublicId(publicId);

        if (dto.getArtistTypes() != null && !dto.getArtistTypes().isEmpty()) {
            artist.setArtistTypes(dto.getArtistTypes());
        }

        return artistRepository.save(artist);
    }

    public boolean checkArtistExists(String artistName) {
        LOGGER.info("Checking if artist {} exists", artistName);
        return artistRepository.existsByArtistNameEnIgnoreCase(artistName);
    }
}
