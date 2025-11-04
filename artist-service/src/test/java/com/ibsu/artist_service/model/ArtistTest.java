package com.ibsu.artist_service.model;

import com.ibsu.common.enums.ArtistType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("Artist Entity Tests")
class ArtistTest {

    private Artist artist;
    private final String ARTIST_NAME_EN = "John Doe";
    private final String ARTIST_NAME_KA = "ჯონ დოე";
    private final String ARTIST_BIO_EN = "A talented artist";
    private final String ARTIST_BIO_KA = "ნიჭიერი მხატვარი";
    private final String IMAGE_URL = "https://example.com/image.jpg";
    private final String CLOUDINARY_PUBLIC_ID = "public_id_123";
    private final Long ARTIST_ID = 1L;

    @BeforeEach
    void setUp() {
        artist = new Artist();
    }

    @Nested
    @DisplayName("Constructor Tests")
    class ConstructorTests {

        @Test
        @DisplayName("Default constructor should create empty artist")
        void defaultConstructor_ShouldCreateEmptyArtist() {
            Artist emptyArtist = new Artist();
            
            assertNotNull(emptyArtist);
            assertNull(emptyArtist.getArtistId());
            assertNull(emptyArtist.getArtistNameEn());
            assertNull(emptyArtist.getArtistNameKa());
            assertNull(emptyArtist.getArtistBioEn());
            assertNull(emptyArtist.getArtistBioKa());
            assertNull(emptyArtist.getImageUrl());
            assertNull(emptyArtist.getCloudinaryPublicId());
            assertNull(emptyArtist.getCreated());
            assertNull(emptyArtist.getUpdated());
            assertNotNull(emptyArtist.getArtistTypes());
            assertTrue(emptyArtist.getArtistTypes().isEmpty());
        }

        @Test
        @DisplayName("Parameterized constructor should set all fields and created timestamp")
        void parameterizedConstructor_ShouldSetAllFieldsAndCreatedTimestamp() {
            LocalDateTime beforeCreation = LocalDateTime.now();
            
            Artist newArtist = new Artist(ARTIST_NAME_EN, ARTIST_NAME_KA, ARTIST_BIO_EN, 
                                        ARTIST_BIO_KA, IMAGE_URL);
            
            LocalDateTime afterCreation = LocalDateTime.now();
            
            assertNotNull(newArtist);
            assertEquals(ARTIST_NAME_EN, newArtist.getArtistNameEn());
            assertEquals(ARTIST_NAME_KA, newArtist.getArtistNameKa());
            assertEquals(ARTIST_BIO_EN, newArtist.getArtistBioEn());
            assertEquals(ARTIST_BIO_KA, newArtist.getArtistBioKa());
            assertEquals(IMAGE_URL, newArtist.getImageUrl());
            assertNotNull(newArtist.getCreated());
            assertTrue(newArtist.getCreated().isAfter(beforeCreation.minusSeconds(1)));
            assertTrue(newArtist.getCreated().isBefore(afterCreation.plusSeconds(1)));
            assertNull(newArtist.getUpdated());
            assertNotNull(newArtist.getArtistTypes());
            assertTrue(newArtist.getArtistTypes().isEmpty());
        }

        @Test
        @DisplayName("Parameterized constructor should handle null values")
        void parameterizedConstructor_ShouldHandleNullValues() {
            Artist newArtist = new Artist(null, null, null, null, null);
            
            assertNotNull(newArtist);
            assertNull(newArtist.getArtistNameEn());
            assertNull(newArtist.getArtistNameKa());
            assertNull(newArtist.getArtistBioEn());
            assertNull(newArtist.getArtistBioKa());
            assertNull(newArtist.getImageUrl());
            assertNotNull(newArtist.getCreated());
            assertNull(newArtist.getUpdated());
        }
    }

    @Nested
    @DisplayName("Getter and Setter Tests")
    class GetterSetterTests {

        @Test
        @DisplayName("ArtistId getter and setter should work correctly")
        void artistId_GetterAndSetter_ShouldWorkCorrectly() {
            artist.setArtistId(ARTIST_ID);
            assertEquals(ARTIST_ID, artist.getArtistId());
        }

        @Test
        @DisplayName("ArtistNameEn getter and setter should work correctly")
        void artistNameEn_GetterAndSetter_ShouldWorkCorrectly() {
            artist.setArtistNameEn(ARTIST_NAME_EN);
            assertEquals(ARTIST_NAME_EN, artist.getArtistNameEn());
        }

        @Test
        @DisplayName("ArtistNameKa getter and setter should work correctly")
        void artistNameKa_GetterAndSetter_ShouldWorkCorrectly() {
            artist.setArtistNameKa(ARTIST_NAME_KA);
            assertEquals(ARTIST_NAME_KA, artist.getArtistNameKa());
        }

        @Test
        @DisplayName("ArtistBioEn getter and setter should work correctly")
        void artistBioEn_GetterAndSetter_ShouldWorkCorrectly() {
            artist.setArtistBioEn(ARTIST_BIO_EN);
            assertEquals(ARTIST_BIO_EN, artist.getArtistBioEn());
        }

        @Test
        @DisplayName("ArtistBioKa getter and setter should work correctly")
        void artistBioKa_GetterAndSetter_ShouldWorkCorrectly() {
            artist.setArtistBioKa(ARTIST_BIO_KA);
            assertEquals(ARTIST_BIO_KA, artist.getArtistBioKa());
        }

        @Test
        @DisplayName("ImageUrl getter and setter should work correctly")
        void imageUrl_GetterAndSetter_ShouldWorkCorrectly() {
            artist.setImageUrl(IMAGE_URL);
            assertEquals(IMAGE_URL, artist.getImageUrl());
        }

        @Test
        @DisplayName("CloudinaryPublicId getter and setter should work correctly")
        void cloudinaryPublicId_GetterAndSetter_ShouldWorkCorrectly() {
            artist.setCloudinaryPublicId(CLOUDINARY_PUBLIC_ID);
            assertEquals(CLOUDINARY_PUBLIC_ID, artist.getCloudinaryPublicId());
        }

        @Test
        @DisplayName("Created getter and setter should work correctly")
        void created_GetterAndSetter_ShouldWorkCorrectly() {
            LocalDateTime now = LocalDateTime.now();
            artist.setCreated(now);
            assertEquals(now, artist.getCreated());
        }

        @Test
        @DisplayName("Updated getter and setter should work correctly")
        void updated_GetterAndSetter_ShouldWorkCorrectly() {
            LocalDateTime now = LocalDateTime.now();
            artist.setUpdated(now);
            assertEquals(now, artist.getUpdated());
        }

        @Test
        @DisplayName("All setters should handle null values")
        void setters_ShouldHandleNullValues() {
            artist.setArtistId(null);
            artist.setArtistNameEn(null);
            artist.setArtistNameKa(null);
            artist.setArtistBioEn(null);
            artist.setArtistBioKa(null);
            artist.setImageUrl(null);
            artist.setCloudinaryPublicId(null);
            artist.setCreated(null);
            artist.setUpdated(null);

            assertNull(artist.getArtistId());
            assertNull(artist.getArtistNameEn());
            assertNull(artist.getArtistNameKa());
            assertNull(artist.getArtistBioEn());
            assertNull(artist.getArtistBioKa());
            assertNull(artist.getImageUrl());
            assertNull(artist.getCloudinaryPublicId());
            assertNull(artist.getCreated());
            assertNull(artist.getUpdated());
        }
    }

    @Nested
    @DisplayName("ArtistTypes Collection Tests")
    class ArtistTypesCollectionTests {

        @Test
        @DisplayName("ArtistTypes should be initialized as empty HashSet")
        void artistTypes_ShouldBeInitializedAsEmptyHashSet() {
            assertNotNull(artist.getArtistTypes());
            assertTrue(artist.getArtistTypes().isEmpty());
            assertInstanceOf(HashSet.class, artist.getArtistTypes());
        }

        @Test
        @DisplayName("ArtistTypes setter should replace the collection")
        void artistTypes_SetterShouldReplaceCollection() {
            Set<ArtistType> newTypes = new HashSet<>();
            newTypes.add(ArtistType.PAINTER);
            newTypes.add(ArtistType.SCULPTOR);

            artist.setArtistTypes(newTypes);

            assertEquals(newTypes, artist.getArtistTypes());
            assertEquals(2, artist.getArtistTypes().size());
            assertTrue(artist.getArtistTypes().contains(ArtistType.PAINTER));
            assertTrue(artist.getArtistTypes().contains(ArtistType.SCULPTOR));
        }

        @Test
        @DisplayName("ArtistTypes setter should handle null values")
        void artistTypes_SetterShouldHandleNullValues() {
            artist.setArtistTypes(null);
            assertNull(artist.getArtistTypes());
        }

        @Test
        @DisplayName("ArtistTypes should support adding individual types")
        void artistTypes_ShouldSupportAddingIndividualTypes() {
            artist.getArtistTypes().add(ArtistType.PAINTER);
            
            assertEquals(1, artist.getArtistTypes().size());
            assertTrue(artist.getArtistTypes().contains(ArtistType.PAINTER));
            assertFalse(artist.getArtistTypes().contains(ArtistType.SCULPTOR));
        }

        @Test
        @DisplayName("ArtistTypes should support removing individual types")
        void artistTypes_ShouldSupportRemovingIndividualTypes() {
            artist.getArtistTypes().add(ArtistType.PAINTER);
            artist.getArtistTypes().add(ArtistType.SCULPTOR);
            
            artist.getArtistTypes().remove(ArtistType.PAINTER);
            
            assertEquals(1, artist.getArtistTypes().size());
            assertFalse(artist.getArtistTypes().contains(ArtistType.PAINTER));
            assertTrue(artist.getArtistTypes().contains(ArtistType.SCULPTOR));
        }

        @Test
        @DisplayName("ArtistTypes should support clearing all types")
        void artistTypes_ShouldSupportClearingAllTypes() {
            artist.getArtistTypes().add(ArtistType.PAINTER);
            artist.getArtistTypes().add(ArtistType.SCULPTOR);
            
            artist.getArtistTypes().clear();
            
            assertTrue(artist.getArtistTypes().isEmpty());
        }

        @Test
        @DisplayName("ArtistTypes should not allow duplicate types")
        void artistTypes_ShouldNotAllowDuplicateTypes() {
            artist.getArtistTypes().add(ArtistType.PAINTER);
            artist.getArtistTypes().add(ArtistType.PAINTER);
            
            assertEquals(1, artist.getArtistTypes().size());
            assertTrue(artist.getArtistTypes().contains(ArtistType.PAINTER));
        }
    }

    @Nested
    @DisplayName("Timestamp Behavior Tests")
    class TimestampBehaviorTests {

        @Test
        @DisplayName("Created timestamp should be set in parameterized constructor")
        void createdTimestamp_ShouldBeSetInParameterizedConstructor() {
            LocalDateTime beforeCreation = LocalDateTime.now();
            Artist newArtist = new Artist(ARTIST_NAME_EN, ARTIST_NAME_KA, ARTIST_BIO_EN, 
                                        ARTIST_BIO_KA, IMAGE_URL);
            LocalDateTime afterCreation = LocalDateTime.now();
            
            assertNotNull(newArtist.getCreated());
            assertTrue(newArtist.getCreated().isAfter(beforeCreation.minusSeconds(1)));
            assertTrue(newArtist.getCreated().isBefore(afterCreation.plusSeconds(1)));
        }

        @Test
        @DisplayName("Updated timestamp should be null initially")
        void updatedTimestamp_ShouldBeNullInitially() {
            Artist newArtist = new Artist(ARTIST_NAME_EN, ARTIST_NAME_KA, ARTIST_BIO_EN, 
                                        ARTIST_BIO_KA, IMAGE_URL);
            assertNull(newArtist.getUpdated());
        }

        @Test
        @DisplayName("Created and updated timestamps should be independent")
        void createdAndUpdatedTimestamps_ShouldBeIndependent() {
            LocalDateTime createdTime = LocalDateTime.now().minusDays(1);
            LocalDateTime updatedTime = LocalDateTime.now();
            
            artist.setCreated(createdTime);
            artist.setUpdated(updatedTime);
            
            assertEquals(createdTime, artist.getCreated());
            assertEquals(updatedTime, artist.getUpdated());
            assertNotEquals(artist.getCreated(), artist.getUpdated());
        }
    }

    @Nested
    @DisplayName("Integration Tests")
    class IntegrationTests {

        @Test
        @DisplayName("Complete artist object should work with all fields set")
        void completeArtistObject_ShouldWorkWithAllFieldsSet() {
            // Set all fields
            artist.setArtistId(ARTIST_ID);
            artist.setArtistNameEn(ARTIST_NAME_EN);
            artist.setArtistNameKa(ARTIST_NAME_KA);
            artist.setArtistBioEn(ARTIST_BIO_EN);
            artist.setArtistBioKa(ARTIST_BIO_KA);
            artist.setImageUrl(IMAGE_URL);
            artist.setCloudinaryPublicId(CLOUDINARY_PUBLIC_ID);
            
            LocalDateTime created = LocalDateTime.now().minusDays(1);
            LocalDateTime updated = LocalDateTime.now();
            artist.setCreated(created);
            artist.setUpdated(updated);
            
            Set<ArtistType> types = new HashSet<>();
            types.add(ArtistType.PAINTER);
            types.add(ArtistType.SCULPTOR);
            artist.setArtistTypes(types);
            
            // Verify all fields
            assertEquals(ARTIST_ID, artist.getArtistId());
            assertEquals(ARTIST_NAME_EN, artist.getArtistNameEn());
            assertEquals(ARTIST_NAME_KA, artist.getArtistNameKa());
            assertEquals(ARTIST_BIO_EN, artist.getArtistBioEn());
            assertEquals(ARTIST_BIO_KA, artist.getArtistBioKa());
            assertEquals(IMAGE_URL, artist.getImageUrl());
            assertEquals(CLOUDINARY_PUBLIC_ID, artist.getCloudinaryPublicId());
            assertEquals(created, artist.getCreated());
            assertEquals(updated, artist.getUpdated());
            assertEquals(types, artist.getArtistTypes());
            assertEquals(2, artist.getArtistTypes().size());
        }

        @Test
        @DisplayName("Artist should work with only required fields")
        void artist_ShouldWorkWithOnlyRequiredFields() {
            Artist minimalArtist = new Artist(ARTIST_NAME_EN, ARTIST_NAME_KA, ARTIST_BIO_EN, 
                                            ARTIST_BIO_KA, IMAGE_URL);
            
            assertNotNull(minimalArtist);
            assertEquals(ARTIST_NAME_EN, minimalArtist.getArtistNameEn());
            assertEquals(ARTIST_NAME_KA, minimalArtist.getArtistNameKa());
            assertEquals(ARTIST_BIO_EN, minimalArtist.getArtistBioEn());
            assertEquals(ARTIST_BIO_KA, minimalArtist.getArtistBioKa());
            assertEquals(IMAGE_URL, minimalArtist.getImageUrl());
            assertNotNull(minimalArtist.getCreated());
            assertNull(minimalArtist.getUpdated());
            assertNotNull(minimalArtist.getArtistTypes());
            assertTrue(minimalArtist.getArtistTypes().isEmpty());
        }
    }

    @Nested
    @DisplayName("Edge Cases and Boundary Tests")
    class EdgeCasesAndBoundaryTests {

        @Test
        @DisplayName("Artist should handle empty strings")
        void artist_ShouldHandleEmptyStrings() {
            artist.setArtistNameEn("");
            artist.setArtistNameKa("");
            artist.setArtistBioEn("");
            artist.setArtistBioKa("");
            artist.setImageUrl("");
            artist.setCloudinaryPublicId("");
            
            assertEquals("", artist.getArtistNameEn());
            assertEquals("", artist.getArtistNameKa());
            assertEquals("", artist.getArtistBioEn());
            assertEquals("", artist.getArtistBioKa());
            assertEquals("", artist.getImageUrl());
            assertEquals("", artist.getCloudinaryPublicId());
        }

        @Test
        @DisplayName("Artist should handle very long strings")
        void artist_ShouldHandleVeryLongStrings() {
            String longString = "A".repeat(1000);
            
            artist.setArtistNameEn(longString);
            artist.setArtistNameKa(longString);
            artist.setArtistBioEn(longString);
            artist.setArtistBioKa(longString);
            artist.setImageUrl(longString);
            artist.setCloudinaryPublicId(longString);
            
            assertEquals(longString, artist.getArtistNameEn());
            assertEquals(longString, artist.getArtistNameKa());
            assertEquals(longString, artist.getArtistBioEn());
            assertEquals(longString, artist.getArtistBioKa());
            assertEquals(longString, artist.getImageUrl());
            assertEquals(longString, artist.getCloudinaryPublicId());
        }

        @Test
        @DisplayName("Artist should handle special characters in strings")
        void artist_ShouldHandleSpecialCharactersInStrings() {
            String specialString = "!@#$%^&*()_+-=[]{}|;':\",./<>?`~";
            
            artist.setArtistNameEn(specialString);
            artist.setArtistNameKa(specialString);
            artist.setArtistBioEn(specialString);
            artist.setArtistBioKa(specialString);
            
            assertEquals(specialString, artist.getArtistNameEn());
            assertEquals(specialString, artist.getArtistNameKa());
            assertEquals(specialString, artist.getArtistBioEn());
            assertEquals(specialString, artist.getArtistBioKa());
        }

        @Test
        @DisplayName("Artist should handle unicode characters")
        void artist_ShouldHandleUnicodeCharacters() {
            String unicodeString = "🎨🖼️👨‍🎨";
            
            artist.setArtistNameEn(unicodeString);
            artist.setArtistNameKa(unicodeString);
            artist.setArtistBioEn(unicodeString);
            artist.setArtistBioKa(unicodeString);
            
            assertEquals(unicodeString, artist.getArtistNameEn());
            assertEquals(unicodeString, artist.getArtistNameKa());
            assertEquals(unicodeString, artist.getArtistBioEn());
            assertEquals(unicodeString, artist.getArtistBioKa());
        }
    }
}

