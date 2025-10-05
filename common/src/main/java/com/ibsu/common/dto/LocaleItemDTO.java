package com.ibsu.common.dto;

/**
 * Unified DTO for item information with locale support.
 * This replaces redundant locale fields across different DTOs.
 */
public class LocaleItemDTO {
    private Long itemId;
    private String titleEn;
    private String titleKa;
    private String descriptionEn;
    private String descriptionKa;
    private String artistEn;
    private String artistKa;
    private String imageUrl;
    private Double price;

    public LocaleItemDTO() {
    }

    public LocaleItemDTO(Long itemId, String titleEn, String titleKa, String descriptionEn, String descriptionKa,
                        String artistEn, String artistKa, String imageUrl, Double price) {
        this.itemId = itemId;
        this.titleEn = titleEn;
        this.titleKa = titleKa;
        this.descriptionEn = descriptionEn;
        this.descriptionKa = descriptionKa;
        this.artistEn = artistEn;
        this.artistKa = artistKa;
        this.imageUrl = imageUrl;
        this.price = price;
    }

    // Getters and setters
    public Long getItemId() {
        return itemId;
    }

    public void setItemId(Long itemId) {
        this.itemId = itemId;
    }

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

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    /**
     * Creates a LocaleItemDTO from ItemPreviewDTO
     */
    public static LocaleItemDTO fromItemPreview(ItemPreviewDTO itemPreview) {
        return new LocaleItemDTO(
            itemPreview.getItemId(),
            itemPreview.getTitleEn(),
            itemPreview.getTitleKa(),
            itemPreview.getDescriptionEn(),
            itemPreview.getDescriptionKa(),
            itemPreview.getArtistEn(),
            itemPreview.getArtistKa(),
            itemPreview.getImageUrl(),
            itemPreview.getPrice()
        );
    }

    /**
     * Converts this LocaleItemDTO to ItemPreviewDTO
     */
    public ItemPreviewDTO toItemPreview() {
        return new ItemPreviewDTO(
            this.itemId,
            this.titleEn,
            this.titleKa,
            this.descriptionEn,
            this.descriptionKa,
            this.price,
            this.artistEn,
            this.artistKa,
            this.imageUrl
        );
    }
}
