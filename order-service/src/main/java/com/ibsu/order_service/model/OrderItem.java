package com.ibsu.order_service.model;

import jakarta.persistence.*;

@Entity
@Table(name = "order_items")
public class OrderItem {

    @Id
    @SequenceGenerator(name = "order_item_id_seq", sequenceName = "order_item_id_seq", allocationSize = 1)
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "order_item_id_seq")
    private Long id;

    private Long itemId;

    private String itemNameEn;
    private String itemNameKa;

    private String itemImage;

    private Double priceSnapshot;

    private String artistNameEn;
    private String artistNameKa;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id")
    private Order order;

    public OrderItem(Long itemId, String itemNameEn, String itemNameKa, String itemImage, Double priceSnapshot, String artistNameEn, String artistNameKa) {
        this.itemId = itemId;
        this.itemNameEn = itemNameEn;
        this.itemNameKa = itemNameKa;
        this.itemImage = itemImage;
        this.priceSnapshot = priceSnapshot;
        this.artistNameEn = artistNameEn;
        this.artistNameKa = artistNameKa;
    }

    public OrderItem() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public Order getOrder() {
        return order;
    }

    public void setOrder(Order order) {
        this.order = order;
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
}

