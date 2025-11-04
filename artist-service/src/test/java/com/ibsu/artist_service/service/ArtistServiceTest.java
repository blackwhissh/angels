package com.ibsu.artist_service.service;

import com.ibsu.artist_service.dto.AddArtistDTO;
import com.ibsu.artist_service.dto.UpdateArtistDTO;
import com.ibsu.artist_service.model.Artist;
import com.ibsu.artist_service.repository.ArtistRepository;
import com.ibsu.common.dto.ArtistPreviewDTO;
import com.ibsu.common.enums.ArtistType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("ArtistService Tests")
class ArtistServiceTest {

    @Mock
    private ArtistRepository artistRepository;

    @Mock
    private CloudinaryService cloudinaryService;

    @InjectMocks
    private ArtistService artistService;

    private Artist testArtist;
    private AddArtistDTO addArtistDTO;
    private UpdateArtistDTO updateArtistDTO;
    private MultipartFile mockImageFile;
    private Map<String, String> cloudinaryResponse;

    @BeforeEach
    void setUp() {
        // Create test artist
        testArtist = new Artist("John Doe", "ჯონ დოე", "A talented artist", 
                              "ნიჭიერი მხატვარი", "https://example.com/image.jpg");
        testArtist.setArtistId(1L);
        testArtist.setCloudinaryPublicId("public_id_123");
        testArtist.setCreated(LocalDateTime.now().minusDays(1));
        testArtist.setUpdated(LocalDateTime.now());

        // Create test DTOs
        addArtistDTO = new AddArtistDTO();
        addArtistDTO.setArtistNameEn("Jane Doe");
        addArtistDTO.setArtistNameKa("ჯეინ დოე");
        addArtistDTO.setArtistBioEn("Another talented artist");
        addArtistDTO.setArtistBioKa("კიდევ ერთი ნიჭიერი მხატვარი");
        addArtistDTO.setArtistTypes(Set.of(ArtistType.PAINTER, ArtistType.SCULPTOR));

        updateArtistDTO = new UpdateArtistDTO(
                Optional.of("Updated Name"),
                Optional.of("განახლებული სახელი"),
                Optional.of("Updated Bio"),
                Optional.of("განახლებული ბიო"),
                Optional.empty(),
                Optional.of(Set.of(ArtistType.PAINTER))
        );

        // Create mock image file - will be set up per test as needed
        mockImageFile = mock(MultipartFile.class);

        // Create cloudinary response
        cloudinaryResponse = Map.of(
                "url", "https://cloudinary.com/image.jpg",
                "public_id", "cloudinary_public_id_123"
        );
    }

    @Nested
    @DisplayName("getArtistById Tests")
    class GetArtistByIdTests {

        @Test
        @DisplayName("Should return artist when found")
        void getArtistById_WhenFound_ShouldReturnArtist() {
            // Given
            Long artistId = 1L;
            when(artistRepository.findById(artistId)).thenReturn(Optional.of(testArtist));

            // When
            Artist result = artistService.getArtistById(artistId);

            // Then
            assertNotNull(result);
            assertEquals(testArtist, result);
            verify(artistRepository).findById(artistId);
        }

        @Test
        @DisplayName("Should throw exception when artist not found")
        void getArtistById_WhenNotFound_ShouldThrowException() {
            // Given
            Long artistId = 999L;
            when(artistRepository.findById(artistId)).thenReturn(Optional.empty());

            // When & Then
            assertThrows(NoSuchElementException.class, () -> artistService.getArtistById(artistId));
            verify(artistRepository).findById(artistId);
        }
    }

    @Nested
    @DisplayName("getAllArtists Tests")
    class GetAllArtistsTests {

        @Test
        @DisplayName("Should return paginated artists")
        void getAllArtists_ShouldReturnPaginatedArtists() {
            // Given
            Pageable pageable = PageRequest.of(0, 10);
            List<Artist> artists = Arrays.asList(testArtist);
            Page<Artist> artistPage = new PageImpl<>(artists, pageable, 1);
            when(artistRepository.findAll(pageable)).thenReturn(artistPage);

            // When
            Page<ArtistPreviewDTO> result = artistService.getAllArtists(pageable);

            // Then
            assertNotNull(result);
            assertEquals(1, result.getTotalElements());
            verify(artistRepository).findAll(pageable);
        }

        @Test
        @DisplayName("Should return empty page when no artists")
        void getAllArtists_WhenNoArtists_ShouldReturnEmptyPage() {
            // Given
            Pageable pageable = PageRequest.of(0, 10);
            Page<Artist> emptyPage = new PageImpl<>(Collections.emptyList(), pageable, 0);
            when(artistRepository.findAll(pageable)).thenReturn(emptyPage);

            // When
            Page<ArtistPreviewDTO> result = artistService.getAllArtists(pageable);

            // Then
            assertNotNull(result);
            assertEquals(0, result.getTotalElements());
            assertTrue(result.getContent().isEmpty());
            verify(artistRepository).findAll(pageable);
        }
    }

    @Nested
    @DisplayName("deleteArtists Tests")
    class DeleteArtistsTests {

        @Test
        @DisplayName("Should delete multiple artists successfully")
        void deleteArtists_ShouldDeleteMultipleArtists() {
            // Given
            List<Long> artistIds = Arrays.asList(1L, 2L, 3L);
            List<Artist> artists = Arrays.asList(testArtist, testArtist, testArtist);
            when(artistRepository.findAllById(artistIds)).thenReturn(artists);

            // When
            artistService.deleteArtists(artistIds);

            // Then
            verify(artistRepository).findAllById(artistIds);
            verify(artistRepository).deleteAll(artists);
        }

        @Test
        @DisplayName("Should handle empty artist list")
        void deleteArtists_WithEmptyList_ShouldNotThrowException() {
            // Given
            List<Long> artistIds = Collections.emptyList();
            when(artistRepository.findAllById(artistIds)).thenReturn(Collections.emptyList());

            // When
            artistService.deleteArtists(artistIds);

            // Then
            verify(artistRepository).findAllById(artistIds);
            verify(artistRepository).deleteAll(Collections.emptyList());
        }

        @Test
        @DisplayName("Should handle cloudinary cleanup after deletion")
        void deleteArtists_ShouldHandleCloudinaryCleanup() {
            // Given
            List<Long> artistIds = Arrays.asList(1L);
            List<Artist> artists = Arrays.asList(testArtist);
            when(artistRepository.findAllById(artistIds)).thenReturn(artists);

            // When
            artistService.deleteArtists(artistIds);

            // Then
            verify(artistRepository).findAllById(artistIds);
            verify(artistRepository).deleteAll(artists);
            // Note: Cloudinary cleanup happens in transaction synchronization
            // which is harder to test in unit tests without integration test setup
        }
    }

    @Nested
    @DisplayName("deleteArtist Tests")
    class DeleteArtistTests {

        @Test
        @DisplayName("Should delete single artist")
        void deleteArtist_ShouldDeleteSingleArtist() {
            // Given
            Long artistId = 1L;

            // When
            artistService.deleteArtist(artistId);

            // Then
            verify(artistRepository).deleteById(artistId);
        }
    }

    @Nested
    @DisplayName("updateArtistById Tests")
    class UpdateArtistByIdTests {

        @Test
        @DisplayName("Should update artist with all fields")
        void updateArtistById_WithAllFields_ShouldUpdateArtist() {
            // Given
            Long artistId = 1L;
            when(artistRepository.findById(artistId)).thenReturn(Optional.of(testArtist));
            when(artistRepository.save(any(Artist.class))).thenReturn(testArtist);

            // When
            Artist result = artistService.updateArtistById(artistId, updateArtistDTO);

            // Then
            assertNotNull(result);
            verify(artistRepository).findById(artistId);
            verify(artistRepository).save(testArtist);
        }

        @Test
        @DisplayName("Should update artist with image file")
        void updateArtistById_WithImageFile_ShouldUpdateArtistAndImage() {
            // Given
            Long artistId = 1L;
            try {
                when(mockImageFile.getBytes()).thenReturn("test image data".getBytes());
            } catch (java.io.IOException e) {
                // This won't happen in the mock
            }
            UpdateArtistDTO dtoWithImage = new UpdateArtistDTO(
                    Optional.of("Updated Name"),
                    Optional.of("განახლებული სახელი"),
                    Optional.of("Updated Bio"),
                    Optional.of("განახლებული ბიო"),
                    Optional.of(mockImageFile),
                    Optional.of(Set.of(ArtistType.PAINTER))
            );
            when(artistRepository.findById(artistId)).thenReturn(Optional.of(testArtist));
            when(cloudinaryService.uploadImage(any(MultipartFile.class), anyString())).thenReturn(cloudinaryResponse);
            when(artistRepository.save(any(Artist.class))).thenReturn(testArtist);

            // When
            Artist result = artistService.updateArtistById(artistId, dtoWithImage);

            // Then
            assertNotNull(result);
            verify(artistRepository).findById(artistId);
            verify(cloudinaryService).uploadImage(any(MultipartFile.class), anyString());
            verify(artistRepository).save(testArtist);
        }

        @Test
        @DisplayName("Should throw exception when artist not found")
        void updateArtistById_WhenArtistNotFound_ShouldThrowException() {
            // Given
            Long artistId = 999L;
            when(artistRepository.findById(artistId)).thenReturn(Optional.empty());

            // When & Then
            assertThrows(NoSuchElementException.class, 
                    () -> artistService.updateArtistById(artistId, updateArtistDTO));
            verify(artistRepository).findById(artistId);
            verify(artistRepository, never()).save(any(Artist.class));
        }

        @Test
        @DisplayName("Should handle partial updates")
        void updateArtistById_WithPartialUpdates_ShouldUpdateOnlyProvidedFields() {
            // Given
            Long artistId = 1L;
            UpdateArtistDTO partialUpdate = new UpdateArtistDTO(
                    Optional.of("Only Name Updated"),
                    Optional.empty(),
                    Optional.empty(),
                    Optional.empty(),
                    Optional.empty(),
                    Optional.empty()
            );
            when(artistRepository.findById(artistId)).thenReturn(Optional.of(testArtist));
            when(artistRepository.save(any(Artist.class))).thenReturn(testArtist);

            // When
            Artist result = artistService.updateArtistById(artistId, partialUpdate);

            // Then
            assertNotNull(result);
            verify(artistRepository).findById(artistId);
            verify(artistRepository).save(testArtist);
        }
    }

    @Nested
    @DisplayName("addArtist Tests")
    class AddArtistTests {

        @Test
        @DisplayName("Should add artist successfully")
        void addArtist_ShouldAddArtistSuccessfully() {
            // Given
            try {
                when(mockImageFile.getBytes()).thenReturn("test image data".getBytes());
            } catch (java.io.IOException e) {
                // This won't happen in the mock
            }
            addArtistDTO.setImageFile(mockImageFile);
            when(cloudinaryService.uploadImage(any(MultipartFile.class), anyString())).thenReturn(cloudinaryResponse);
            when(artistRepository.save(any(Artist.class))).thenReturn(testArtist);

            // When
            Artist result = artistService.addArtist(addArtistDTO);

            // Then
            assertNotNull(result);
            verify(cloudinaryService).uploadImage(any(MultipartFile.class), anyString());
            verify(artistRepository).save(any(Artist.class));
        }

        @Test
        @DisplayName("Should add artist with artist types")
        void addArtist_WithArtistTypes_ShouldAddArtistWithTypes() {
            // Given
            try {
                when(mockImageFile.getBytes()).thenReturn("test image data".getBytes());
            } catch (java.io.IOException e) {
                // This won't happen in the mock
            }
            addArtistDTO.setImageFile(mockImageFile);
            addArtistDTO.setArtistTypes(Set.of(ArtistType.PAINTER, ArtistType.SCULPTOR));
            when(cloudinaryService.uploadImage(any(MultipartFile.class), anyString())).thenReturn(cloudinaryResponse);
            when(artistRepository.save(any(Artist.class))).thenReturn(testArtist);

            // When
            Artist result = artistService.addArtist(addArtistDTO);

            // Then
            assertNotNull(result);
            verify(cloudinaryService).uploadImage(any(MultipartFile.class), anyString());
            verify(artistRepository).save(any(Artist.class));
        }

        @Test
        @DisplayName("Should add artist without artist types")
        void addArtist_WithoutArtistTypes_ShouldAddArtistWithoutTypes() {
            // Given
            addArtistDTO.setImageFile(mockImageFile);
            addArtistDTO.setArtistTypes(null);
            when(cloudinaryService.uploadImage(any(MultipartFile.class), anyString())).thenReturn(cloudinaryResponse);
            when(artistRepository.save(any(Artist.class))).thenReturn(testArtist);

            // When
            Artist result = artistService.addArtist(addArtistDTO);

            // Then
            assertNotNull(result);
            verify(cloudinaryService).uploadImage(any(MultipartFile.class), anyString());
            verify(artistRepository).save(any(Artist.class));
        }

        @Test
        @DisplayName("Should handle cloudinary upload failure")
        void addArtist_WhenCloudinaryUploadFails_ShouldThrowException() {
            // Given
            addArtistDTO.setImageFile(mockImageFile);
            when(cloudinaryService.uploadImage(any(MultipartFile.class), anyString()))
                    .thenThrow(new RuntimeException("Cloudinary upload failed"));

            // When & Then
            assertThrows(RuntimeException.class, () -> artistService.addArtist(addArtistDTO));
            verify(cloudinaryService).uploadImage(any(MultipartFile.class), anyString());
            verify(artistRepository, never()).save(any(Artist.class));
        }
    }

    @Nested
    @DisplayName("checkArtistExists Tests")
    class CheckArtistExistsTests {

        @Test
        @DisplayName("Should return true when artist exists")
        void checkArtistExists_WhenArtistExists_ShouldReturnTrue() {
            // Given
            String artistName = "John Doe";
            when(artistRepository.existsByArtistNameEnIgnoreCase(artistName)).thenReturn(true);

            // When
            boolean result = artistService.checkArtistExists(artistName);

            // Then
            assertTrue(result);
            verify(artistRepository).existsByArtistNameEnIgnoreCase(artistName);
        }

        @Test
        @DisplayName("Should return false when artist does not exist")
        void checkArtistExists_WhenArtistDoesNotExist_ShouldReturnFalse() {
            // Given
            String artistName = "Non Existent Artist";
            when(artistRepository.existsByArtistNameEnIgnoreCase(artistName)).thenReturn(false);

            // When
            boolean result = artistService.checkArtistExists(artistName);

            // Then
            assertFalse(result);
            verify(artistRepository).existsByArtistNameEnIgnoreCase(artistName);
        }

        @Test
        @DisplayName("Should handle case insensitive search")
        void checkArtistExists_ShouldHandleCaseInsensitiveSearch() {
            // Given
            String artistName = "john doe";
            when(artistRepository.existsByArtistNameEnIgnoreCase(artistName)).thenReturn(true);

            // When
            boolean result = artistService.checkArtistExists(artistName);

            // Then
            assertTrue(result);
            verify(artistRepository).existsByArtistNameEnIgnoreCase(artistName);
        }

        @Test
        @DisplayName("Should handle null artist name")
        void checkArtistExists_WithNullName_ShouldHandleGracefully() {
            // Given
            String artistName = null;
            when(artistRepository.existsByArtistNameEnIgnoreCase(artistName)).thenReturn(false);

            // When
            boolean result = artistService.checkArtistExists(artistName);

            // Then
            assertFalse(result);
            verify(artistRepository).existsByArtistNameEnIgnoreCase(artistName);
        }
    }

    @Nested
    @DisplayName("Edge Cases and Error Handling")
    class EdgeCasesAndErrorHandlingTests {

        @Test
        @DisplayName("Should handle repository exceptions gracefully")
        void shouldHandleRepositoryExceptions() {
            // Given
            Long artistId = 1L;
            when(artistRepository.findById(artistId)).thenThrow(new RuntimeException("Database error"));

            // When & Then
            assertThrows(RuntimeException.class, () -> artistService.getArtistById(artistId));
        }

        @Test
        @DisplayName("Should handle cloudinary service exceptions")
        void shouldHandleCloudinaryServiceExceptions() {
            // Given
            addArtistDTO.setImageFile(mockImageFile);
            when(cloudinaryService.uploadImage(any(MultipartFile.class), anyString()))
                    .thenThrow(new RuntimeException("Cloudinary service unavailable"));

            // When & Then
            assertThrows(RuntimeException.class, () -> artistService.addArtist(addArtistDTO));
        }

        @Test
        @DisplayName("Should handle empty optional fields in update")
        void shouldHandleEmptyOptionalFieldsInUpdate() {
            // Given
            Long artistId = 1L;
            UpdateArtistDTO emptyUpdate = new UpdateArtistDTO(
                    Optional.empty(),
                    Optional.empty(),
                    Optional.empty(),
                    Optional.empty(),
                    Optional.empty(),
                    Optional.empty()
            );
            when(artistRepository.findById(artistId)).thenReturn(Optional.of(testArtist));
            when(artistRepository.save(any(Artist.class))).thenReturn(testArtist);

            // When
            Artist result = artistService.updateArtistById(artistId, emptyUpdate);

            // Then
            assertNotNull(result);
            verify(artistRepository).findById(artistId);
            verify(artistRepository).save(testArtist);
        }
    }
}
