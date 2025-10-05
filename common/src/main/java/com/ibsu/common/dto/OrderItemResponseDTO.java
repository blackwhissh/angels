package com.ibsu.common.dto;

/**
 * @deprecated Use LocaleItemSnapshotDTO instead
 */
@Deprecated
public class OrderItemResponseDTO {
    private Long itemId;
    private String itemNameEn;
    private String itemNameKa;
    private String artistNameEn;
    private String artistNameKa;
    private String itemImage;
    private Double priceSnapshot;

    public OrderItemResponseDTO(Long itemId, String itemNameEn, String itemNameKa, String artistNameKa, String artistNameEn, String itemImage, Double priceSnapshot) {
        this.itemId = itemId;
        this.itemNameEn = itemNameEn;
        this.itemNameKa = itemNameKa;
        this.artistNameKa = artistNameKa;
        this.artistNameEn = artistNameEn;
        this.itemImage = itemImage;
        this.priceSnapshot = priceSnapshot;
    }

    public OrderItemResponseDTO() {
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

    public Double getPriceSnapshot() {
        return priceSnapshot;
    }

    public void setPriceSnapshot(Double priceSnapshot) {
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

    public String getArtistNameKa() {
        return artistNameKa;
    }

    public void setArtistNameKa(String artistNameKa) {
        this.artistNameKa = artistNameKa;
    }

    public String getArtistNameEn() {
        return artistNameEn;
    }

    public void setArtistNameEn(String artistNameEn) {
        this.artistNameEn = artistNameEn;
    }
}