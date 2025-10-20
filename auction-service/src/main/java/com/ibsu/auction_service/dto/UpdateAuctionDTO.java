package com.ibsu.auction_service.dto;

import com.ibsu.common.enums.AuctionStatus;
import jakarta.validation.constraints.*;

import java.time.LocalDateTime;

public class UpdateAuctionDTO {
    @Positive(message = "Start price must be positive")
    private Long startPrice;
    
    @Positive(message = "Reserve price must be positive")
    private Long reservePrice;
    
    @Positive(message = "Bid increment must be positive")
    private Long bidIncrement;

    private LocalDateTime startTime;
    
    private LocalDateTime endTime;

    private AuctionStatus auctionStatus;

    @Size(max = 1000, message = "Description in English must not exceed 1000 characters")
    private String descriptionEn;
    
    @Size(max = 1000, message = "Description in Georgian must not exceed 1000 characters")
    private String descriptionKa;

    public UpdateAuctionDTO() {}

    public UpdateAuctionDTO(Long startPrice, Long reservePrice, Long bidIncrement, 
                           LocalDateTime startTime, LocalDateTime endTime, 
                           AuctionStatus auctionStatus, String descriptionEn, String descriptionKa) {
        this.startPrice = startPrice;
        this.reservePrice = reservePrice;
        this.bidIncrement = bidIncrement;
        this.startTime = startTime;
        this.endTime = endTime;
        this.auctionStatus = auctionStatus;
        this.descriptionEn = descriptionEn;
        this.descriptionKa = descriptionKa;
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

    public AuctionStatus getAuctionStatus() {
        return auctionStatus;
    }

    public void setAuctionStatus(AuctionStatus auctionStatus) {
        this.auctionStatus = auctionStatus;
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
}

