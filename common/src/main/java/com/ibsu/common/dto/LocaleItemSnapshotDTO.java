package com.ibsu.common.dto;

/**
 * Unified DTO for item snapshots with locale support and price snapshot.
 * Used for cart items and order items where price needs to be preserved.
 */
public class LocaleItemSnapshotDTO {
    private Long itemId;
    private String titleEn;
    private String titleKa;
    private String descriptionEn;
    private String descriptionKa;
    private String artistEn;
    private String artistKa;
    private String imageUrl;
    private Double priceSnapshot;

    public LocaleItemSnapshotDTO() {
    }

    public LocaleItemSnapshotDTO(Long itemId, String titleEn, String titleKa, String descriptionEn, String descriptionKa,
                                String artistEn, String artistKa, String imageUrl, Double priceSnapshot) {
        this.itemId = itemId;
        this.titleEn = titleEn;
        this.titleKa = titleKa;
        this.descriptionEn = descriptionEn;
        this.descriptionKa = descriptionKa;
        this.artistEn = artistEn;
        this.artistKa = artistKa;
        this.imageUrl = imageUrl;
        this.priceSnapshot = priceSnapshot;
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

    public Double getPriceSnapshot() {
        return priceSnapshot;
    }

    public void setPriceSnapshot(Double priceSnapshot) {
        this.priceSnapshot = priceSnapshot;
    }

    /**
     * Creates a LocaleItemSnapshotDTO from LocaleItemDTO with price snapshot
     */
    public static LocaleItemSnapshotDTO fromLocaleItem(LocaleItemDTO item, Double priceSnapshot) {
        return new LocaleItemSnapshotDTO(
            item.getItemId(),
            item.getTitleEn(),
            item.getTitleKa(),
            item.getDescriptionEn(),
            item.getDescriptionKa(),
            item.getArtistEn(),
            item.getArtistKa(),
            item.getImageUrl(),
            priceSnapshot
        );
    }

    /**
     * Creates a LocaleItemSnapshotDTO from CartItemResponseDTO
     */
    @SuppressWarnings("deprecation")
    public static LocaleItemSnapshotDTO fromCartItemResponse(CartItemResponseDTO cartItem) {
        return new LocaleItemSnapshotDTO(
            cartItem.getItemId(),
            cartItem.getItemNameEn(),
            cartItem.getItemNameKa(),
            cartItem.getDescriptionEn(),
            cartItem.getDescriptionKa(),
            cartItem.getArtistNameEn(),
            cartItem.getArtistNameKa(),
            cartItem.getItemImage(),
            cartItem.getPriceSnapshot()
        );
    }

    /**
     * Creates a LocaleItemSnapshotDTO from OrderItemResponseDTO
     */
    @SuppressWarnings("deprecation")
    public static LocaleItemSnapshotDTO fromOrderItemResponse(OrderItemResponseDTO orderItem) {
        return new LocaleItemSnapshotDTO(
            orderItem.getItemId(),
            orderItem.getItemNameEn(),
            orderItem.getItemNameKa(),
            null, // OrderItemResponseDTO doesn't have description
            null,
            orderItem.getArtistNameEn(),
            orderItem.getArtistNameKa(),
            orderItem.getItemImage(),
            orderItem.getPriceSnapshot()
        );
    }

    /**
     * Converts this to CartItemResponseDTO
     */
    @SuppressWarnings("deprecation")
    public CartItemResponseDTO toCartItemResponse() {
        return new CartItemResponseDTO(
            this.itemId,
            this.titleEn,
            this.titleKa,
            this.imageUrl,
            this.priceSnapshot,
            this.artistEn,
            this.artistKa,
            this.descriptionEn,
            this.descriptionKa
        );
    }

    /**
     * Converts this to OrderItemResponseDTO
     */
    @SuppressWarnings("deprecation")
    public OrderItemResponseDTO toOrderItemResponse() {
        return new OrderItemResponseDTO(
            this.itemId,
            this.titleEn,
            this.titleKa,
            this.artistKa,
            this.artistEn,
            this.imageUrl,
            this.priceSnapshot
        );
    }

    @Override
    public String toString() {
        return "LocaleItemSnapshotDTO{" +
                "itemId=" + itemId +
                ", titleEn='" + titleEn + '\'' +
                ", titleKa='" + titleKa + '\'' +
                ", descriptionEn='" + descriptionEn + '\'' +
                ", descriptionKa='" + descriptionKa + '\'' +
                ", artistEn='" + artistEn + '\'' +
                ", artistKa='" + artistKa + '\'' +
                ", imageUrl='" + imageUrl + '\'' +
                ", priceSnapshot=" + priceSnapshot +
                '}';
    }
}
