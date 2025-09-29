package com.ibsu.common.dto;

public class ItemPreviewDTO {
    private Long itemId;
    private String title;
    private String description;
    private Double price;
    private String artistEn;
    private String artistKa;
    private String imageUrl;

    public ItemPreviewDTO() {
    }

    public ItemPreviewDTO(Long itemId, String title, String description, Double price,
                          String artistEn, String artistKa, String imageUrl) {
        this.itemId = itemId;
        this.title = title;
        this.description = description;
        this.price = price;
        this.artistEn = artistEn;
        this.artistKa = artistKa;
        this.imageUrl = imageUrl;
    }

    public Long getItemId() {
        return itemId;
    }

    public void setItemId(Long itemId) {
        this.itemId = itemId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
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
}
