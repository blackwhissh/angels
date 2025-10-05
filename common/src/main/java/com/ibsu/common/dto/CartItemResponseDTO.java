package com.ibsu.common.dto;

/**
 * @deprecated Use LocaleItemSnapshotDTO instead
 */
@Deprecated
public class CartItemResponseDTO {
    private Long itemId;
    private String itemNameEn;
    private String itemNameKa;
    private String itemImage;
    private double priceSnapshot;
    private String artistNameEn;
    private String artistNameKa;
    private String descriptionEn;
    private String descriptionKa;

    public CartItemResponseDTO(Long itemId, String itemNameEn, String itemNameKa,
                               String itemImage, double priceSnapshot,
                               String artistNameEn, String artistNameKa, String descriptionEn, String descriptionKa) {
        this.itemId = itemId;
        this.itemImage = itemImage;
        this.priceSnapshot = priceSnapshot;
        this.artistNameEn = artistNameEn;
        this.artistNameKa = artistNameKa;
        this.itemNameEn = itemNameEn;
        this.itemNameKa = itemNameKa;
        this.descriptionEn = descriptionEn;
        this.descriptionKa = descriptionKa;
    }

    public CartItemResponseDTO() {
    }

    public Long getItemId() {
        return itemId;
    }

    public void setItemId(Long itemId) {
        this.itemId = itemId;
    }

    public String getItemImage() {
        return itemImage;
    }

    public void setItemImage(String itemImage) {
        this.itemImage = itemImage;
    }

    public double getPriceSnapshot() {
        return priceSnapshot;
    }

    public void setPriceSnapshot(double priceSnapshot) {
        this.priceSnapshot = priceSnapshot;
    }

    public String getItemNameEn() {
        return itemNameEn;
    }

    public void setItemNameEn(String itemNameEn) {
        this.itemNameEn = itemNameEn;
    }

    public String getItemNameKa() {
        return itemNameKa;
    }

    public void setItemNameKa(String itemNameKa) {
        this.itemNameKa = itemNameKa;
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

    public String getDescriptionKa() {
        return descriptionKa;
    }

    public void setDescriptionKa(String descriptionKa) {
        this.descriptionKa = descriptionKa;
    }

    public String getDescriptionEn() {
        return descriptionEn;
    }

    public void setDescriptionEn(String descriptionEn) {
        this.descriptionEn = descriptionEn;
    }
}
