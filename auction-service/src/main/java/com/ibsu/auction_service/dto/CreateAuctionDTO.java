package com.ibsu.auction_service.dto;

import com.ibsu.auction_service.model.Auction;
import com.ibsu.common.enums.AuctionStatus;
import jakarta.validation.constraints.*;

import java.time.LocalDateTime;

public class CreateAuctionDTO {
    @NotNull(message = "Item ID is required")
    @Positive(message = "Item ID must be positive")
    private Long itemId;
    
    @NotBlank(message = "Artist name in Georgian is required")
    @Size(max = 100, message = "Artist name in Georgian must not exceed 100 characters")
    private String artistKa;
    
    @NotBlank(message = "Artist name in English is required")
    @Size(max = 100, message = "Artist name in English must not exceed 100 characters")
    private String artistEn;
    
    @NotBlank(message = "Title in English is required")
    @Size(max = 200, message = "Title in English must not exceed 200 characters")
    private String titleEn;
    
    @NotBlank(message = "Title in Georgian is required")
    @Size(max = 200, message = "Title in Georgian must not exceed 200 characters")
    private String titleKa;
    
    @NotBlank(message = "Description in English is required")
    @Size(max = 1000, message = "Description in English must not exceed 1000 characters")
    private String descriptionEn;
    
    @NotBlank(message = "Description in Georgian is required")
    @Size(max = 1000, message = "Description in Georgian must not exceed 1000 characters")
    private String descriptionKa;
    
    @NotBlank(message = "Image URL is required")
    @Size(max = 500, message = "Image URL must not exceed 500 characters")
    private String imageUrl;

    @NotNull(message = "Start time is required")
    @Future(message = "Start time must be in the future")
    private LocalDateTime startTime;
    
    @NotNull(message = "End time is required")
    @Future(message = "End time must be in the future")
    private LocalDateTime endTime;

    @NotNull(message = "Start price is required")
    @Positive(message = "Start price must be positive")
    private Long startPrice;
    
    @Positive(message = "Reserve price must be positive")
    private Long reservePrice;
    
    @NotNull(message = "Bid increment is required")
    @Positive(message = "Bid increment must be positive")
    private Long bidIncrement;

    @NotNull(message = "Auction status is required")
    private AuctionStatus auctionStatus;

    public CreateAuctionDTO(Long itemId, String artistKa, String artistEn, String titleEn, String titleKa, String descriptionEn, String descriptionKa, String imageUrl, LocalDateTime startTime, LocalDateTime endTime, Long startPrice, Long reservePrice, Long bidIncrement, AuctionStatus auctionStatus) {
        this.itemId = itemId;
        this.artistKa = artistKa;
        this.artistEn = artistEn;
        this.titleEn = titleEn;
        this.titleKa = titleKa;
        this.descriptionEn = descriptionEn;
        this.descriptionKa = descriptionKa;
        this.imageUrl = imageUrl;
        this.startTime = startTime;
        this.endTime = endTime;
        this.startPrice = startPrice;
        this.reservePrice = reservePrice;
        this.bidIncrement = bidIncrement;
        this.auctionStatus = auctionStatus;
    }

    public Auction toEntity() {
        Auction auction = new Auction();
        auction.setItemId(this.itemId);
        auction.setArtistKa(this.artistKa);
        auction.setArtistEn(this.artistEn);
        auction.setTitleEn(this.titleEn);
        auction.setTitleKa(this.titleKa);
        auction.setDescriptionEn(this.descriptionEn);
        auction.setDescriptionKa(this.descriptionKa);
        auction.setImageUrl(this.imageUrl);
        auction.setStartTime(this.startTime);
        auction.setEndTime(this.endTime);
        auction.setStartPrice(this.startPrice);
        auction.setReservePrice(this.reservePrice);
        auction.setBidIncrement(this.bidIncrement);
        auction.setAuctionStatus(this.auctionStatus);

        return auction;
    }

    public Long getItemId() {
        return itemId;
    }

    public void setItemId(Long itemId) {
        this.itemId = itemId;
    }

    public String getArtistKa() {
        return artistKa;
    }

    public void setArtistKa(String artistKa) {
        this.artistKa = artistKa;
    }

    public String getArtistEn() {
        return artistEn;
    }

    public void setArtistEn(String artistEn) {
        this.artistEn = artistEn;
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

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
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

    public Long getStartPrice() {
        return startPrice;
    }

    public void setStartPrice(Long startPrice) {
        this.startPrice = startPrice;
    }

    public Long getReservePrice() {
        return reservePrice;
    }

    public void setReservePrice(Long reservePrice) {
        this.reservePrice = reservePrice;
    }

    public Long getBidIncrement() {
        return bidIncrement;
    }

    public void setBidIncrement(Long bidIncrement) {
        this.bidIncrement = bidIncrement;
    }

    public AuctionStatus getAuctionStatus() {
        return auctionStatus;
    }

    public void setAuctionStatus(AuctionStatus auctionStatus) {
        this.auctionStatus = auctionStatus;
    }
}
