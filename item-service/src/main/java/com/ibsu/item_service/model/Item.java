package com.ibsu.item_service.model;

import com.ibsu.common.enums.ItemStatusEnum;
import jakarta.persistence.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "item")
public class Item {
    @Id
    @SequenceGenerator(name = "item_id_seq", sequenceName = "item_id_seq", allocationSize = 1)
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "item_id_seq")
    private Long itemId;
    @Column(name = "title_en")
    private String titleEn;
    @Column(name = "title_ka")
    private String titleKa;
    @Column(name = "description_en")
    private String descriptionEn;
    @Column(name = "description_ka")
    private String descriptionKa;
    private Double price;
    private String artistEn;
    private String artistKa;
    private Long artistId;
    private String size;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "medium_id", nullable = false)
    private Medium medium;
    private String imageUrl;
    private String cloudinaryPublicId;
    private LocalDateTime publishDate;
    private LocalDate paintedDate;
    @Enumerated(EnumType.STRING)
    private ItemStatusEnum itemStatus;

    public String getCloudinaryPublicId() {
        return cloudinaryPublicId;
    }

    public void setCloudinaryPublicId(String cloudinaryPublicId) {
        this.cloudinaryPublicId = cloudinaryPublicId;
    }

    public Item(String titleEn, String titleKa, String descriptionEn, String descriptionKa, String size, Medium medium, Double price,
                String imageUrl, LocalDate paintedDate, String artistEn, String artistKa) {
        this(titleEn, titleKa, descriptionEn, descriptionKa, size, medium, price, imageUrl, paintedDate, artistEn, artistKa, ItemStatusEnum.AVAILABLE);
    }

    public Item(String titleEn, String titleKa, String descriptionEn, String descriptionKa, String size, Medium medium, Double price,
                String imageUrl, LocalDate paintedDate, String artistEn, String artistKa, ItemStatusEnum itemStatus) {
        this.titleEn = titleEn;
        this.titleKa = titleKa;
        this.descriptionEn = descriptionEn;
        this.descriptionKa = descriptionKa;
        this.price = price;
        this.artistEn = artistEn;
        this.artistKa = artistKa;
        this.size = size;
        this.medium = medium;
        this.imageUrl = imageUrl;
        this.publishDate = LocalDateTime.now();
        this.paintedDate = paintedDate;
        this.itemStatus = itemStatus;
    }

    public Item() {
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

    public LocalDateTime getPublishDate() {
        return publishDate;
    }

    public void setPublishDate(LocalDateTime publishDate) {
        this.publishDate = publishDate;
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

    public String getSize() {
        return size;
    }

    public void setSize(String size) {
        this.size = size;
    }

    public Medium getMedium() {
        return medium;
    }

    public void setMedium(Medium medium) {
        this.medium = medium;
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

    public Long getArtistId() {
        return artistId;
    }

    public void setArtistId(Long artistId) {
        this.artistId = artistId;
    }
}
