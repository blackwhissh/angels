package com.ibsu.common.dto;

import java.io.Serializable;

public class ItemPreviewDTO implements Serializable {
    private static final long serialVersionUID = 1L;
    private Long itemId;
    private String titleEn;
    private String titleKa;
    private String descriptionEn;
    private String descriptionKa;
    private Double price;
    private String artistEn;
    private String artistKa;
    private String imageUrl;

    public ItemPreviewDTO() {
    }

    public ItemPreviewDTO(Long itemId, String titleEn, String titleKa, String descriptionEn, String descriptionKa, Double price,
                          String artistEn, String artistKa, String imageUrl) {
        this.itemId = itemId;
        this.titleEn = titleEn;
        this.titleKa = titleKa;
        this.descriptionEn = descriptionEn;
        this.descriptionKa = descriptionKa;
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
