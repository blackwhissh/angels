package com.ibsu.common.dto;

import com.ibsu.common.enums.AuctionStatus;

public class BidResponseDTO {
    private Long auctionId;
    private Long bidAmount;
    private Long userId;
    private String message;
    private Long minNext;
    private AuctionStatus auctionStatus;

    public BidResponseDTO(Long auctionId, Long bidAmount, Long userId, String message, Long minNext, AuctionStatus auctionStatus) {
        this.auctionId = auctionId;
        this.bidAmount = bidAmount;
        this.userId = userId;
        this.message = message;
        this.minNext = minNext;
        this.auctionStatus = auctionStatus;
    }

    public Long getAuctionId() {
        return auctionId;
    }

    public void setAuctionId(Long auctionId) {
        this.auctionId = auctionId;
    }

    public Long getBidAmount() {
        return bidAmount;
    }

    public void setBidAmount(Long bidAmount) {
        this.bidAmount = bidAmount;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public Long getMinNext() {
        return minNext;
    }

    public void setMinNext(Long minNext) {
        this.minNext = minNext;
    }

    public AuctionStatus getAuctionStatus() {
        return auctionStatus;
    }

    public void setAuctionStatus(AuctionStatus auctionStatus) {
        this.auctionStatus = auctionStatus;
    }
}
