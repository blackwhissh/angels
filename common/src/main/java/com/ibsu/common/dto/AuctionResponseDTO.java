package com.ibsu.common.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class AuctionResponseDTO {
    private Long auctionId;
    private String status;

    private Long currentMaxBidPrice;
    private Long currentMaxBidUserId;

    private Long winnerUserId;
    private Long finalPrice;

    private LocalDateTime startTime;
    private LocalDateTime endTime;

    // Locale-specific fields
    private String titleEn;
    private String titleKa;
    private String descriptionEn;
    private String descriptionKa;
    private String artistEn;
    private String artistKa;

    // Item info (from item-service)
    private ItemPreviewDTO item;

    public AuctionResponseDTO() {
    }

    public AuctionResponseDTO(Long auctionId, String status, Long currentMaxBidPrice,
                              Long currentMaxBidUserId, Long winnerUserId, Long finalPrice,
                              LocalDateTime startTime, LocalDateTime endTime, String titleEn, String titleKa,
                              String descriptionEn, String descriptionKa, String artistEn, String artistKa,
                              ItemPreviewDTO item) {
        this.auctionId = auctionId;
        this.status = status;
        this.currentMaxBidPrice = currentMaxBidPrice;
        this.currentMaxBidUserId = currentMaxBidUserId;
        this.winnerUserId = winnerUserId;
        this.finalPrice = finalPrice;
        this.startTime = startTime;
        this.endTime = endTime;
        this.titleEn = titleEn;
        this.titleKa = titleKa;
        this.descriptionEn = descriptionEn;
        this.descriptionKa = descriptionKa;
        this.artistEn = artistEn;
        this.artistKa = artistKa;
        this.item = item;
    }

    public Long getAuctionId() {
        return auctionId;
    }

    public void setAuctionId(Long auctionId) {
        this.auctionId = auctionId;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Long getCurrentMaxBidPrice() {
        return currentMaxBidPrice;
    }

    public void setCurrentMaxBidPrice(Long currentMaxBidPrice) {
        this.currentMaxBidPrice = currentMaxBidPrice;
    }

    public Long getCurrentMaxBidUserId() {
        return currentMaxBidUserId;
    }

    public void setCurrentMaxBidUserId(Long currentMaxBidUserId) {
        this.currentMaxBidUserId = currentMaxBidUserId;
    }

    public Long getWinnerUserId() {
        return winnerUserId;
    }

    public void setWinnerUserId(Long winnerUserId) {
        this.winnerUserId = winnerUserId;
    }

    public Long getFinalPrice() {
        return finalPrice;
    }

    public void setFinalPrice(Long finalPrice) {
        this.finalPrice = finalPrice;
    }

    public LocalDateTime getStartTime() {
        return startTime;
    }

    public void setStartTime(LocalDateTime startTime) {
        this.startTime = startTime;
    }

    public LocalDateTime getEndTime() {
        return endTime;
    }

    public void setEndTime(LocalDateTime endTime) {
        this.endTime = endTime;
    }

    public ItemPreviewDTO getItem() {
        return item;
    }

    public void setItem(ItemPreviewDTO item) {
        this.item = item;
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
}
