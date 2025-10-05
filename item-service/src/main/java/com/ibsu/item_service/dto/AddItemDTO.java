package com.ibsu.item_service.dto;

import com.ibsu.common.enums.ItemStatusEnum;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;

public class AddItemDTO {
    private String titleEn;
    private String titleKa;
    private String descriptionEn;
    private String descriptionKa;
    private String size;
    private String medium;
    private double price;
    private MultipartFile imageFile;
    private LocalDate paintedDate;
    private String artistEn;
    private String artistKa;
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

    public String getMedium() {
        return medium;
    }

    public void setMedium(String medium) {
        this.medium = medium;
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
}
