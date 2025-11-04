package com.ibsu.item_service.dto;

import com.ibsu.common.enums.ItemStatusEnum;
import jakarta.validation.constraints.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;

public class AddItemDTO {
    @NotBlank(message = "Title in English is required")
    @Size(max = 200, message = "Title in English must not exceed 200 characters")
    private String titleEn;
    
    @NotBlank(message = "Title in Georgian is required")
    @Size(max = 200, message = "Title in Georgian must not exceed 200 characters")
    private String titleKa;
    
    @NotBlank(message = "Description in English is required")
    @Size(max = 1000, message = "Description in English must not exceed 1000 characters")
    private String descriptionEn;
    
    @NotBlank(message = "Description in Georgian is required")
    @Size(max = 1000, message = "Description in Georgian must not exceed 1000 characters")
    private String descriptionKa;
    
    @NotBlank(message = "Size is required")
    @Size(max = 50, message = "Size must not exceed 50 characters")
    private String size;
    
    @NotNull(message = "Medium is required")
    private Long mediumId;
    
    @NotNull(message = "Price is required")
    @Positive(message = "Price must be positive")
    @DecimalMax(value = "999999.99", message = "Price must not exceed 999,999.99")
    private double price;
    
    @NotNull(message = "Image file is required")
    private MultipartFile imageFile;
    
    @NotNull(message = "Painted date is required")
    @Past(message = "Painted date must be in the past")
    private LocalDate paintedDate;
    
    @NotBlank(message = "Artist name in English is required")
    @Size(max = 100, message = "Artist name in English must not exceed 100 characters")
    private String artistEn;
    
    @NotBlank(message = "Artist name in Georgian is required")
    @Size(max = 100, message = "Artist name in Georgian must not exceed 100 characters")
    private String artistKa;

    @NotNull(message = "Artist ID is required")
    private Long artistId;
    
    private ItemStatusEnum itemStatus;

    public String getTitleEn() {
        return titleEn;
    }

    public void setTitleEn(String titleEn) {
        this.titleEn = titleEn;
    }

    public String getTitleKa() {
        return titleKa;
    }

    public void setTitleKa(String titleKa) {
        this.titleKa = titleKa;
    }

    public String getDescriptionEn() {
        return descriptionEn;
    }

    public void setDescriptionEn(String descriptionEn) {
        this.descriptionEn = descriptionEn;
    }

    public String getDescriptionKa() {
        return descriptionKa;
    }

    public void setDescriptionKa(String descriptionKa) {
        this.descriptionKa = descriptionKa;
    }

    public String getSize() {
        return size;
    }

    public void setSize(String size) {
        this.size = size;
    }

    public Long getMediumId() {
        return mediumId;
    }

    public void setMediumId(Long mediumId) {
        this.mediumId = mediumId;
    }

    public double getPrice() {
        return price;
    }

    public void setPrice(double price) {
        this.price = price;
    }

    public MultipartFile getImageFile() {
        return imageFile;
    }

    public void setImageFile(MultipartFile imageFile) {
        this.imageFile = imageFile;
    }

    public LocalDate getPaintedDate() {
        return paintedDate;
    }

    public void setPaintedDate(LocalDate paintedDate) {
        this.paintedDate = paintedDate;
    }


    public ItemStatusEnum getItemStatus() {
        return itemStatus;
    }

    public void setItemStatus(ItemStatusEnum itemStatus) {
        this.itemStatus = itemStatus;
    }

    public String getArtistEn() {
        return artistEn;
    }

    public void setArtistEn(String artistEn) {
        this.artistEn = artistEn;
    }

    public String getArtistKa() {
        return artistKa;
    }

    public void setArtistKa(String artistKa) {
        this.artistKa = artistKa;
    }

    public Long getArtistId() {
        return artistId;
    }

    public void setArtistId(Long artistId) {
        this.artistId = artistId;
    }
}
