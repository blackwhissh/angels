package com.ibsu.common.dto;

public class BidUpdateMessage {
    private Long auctionId;
    private Long currentMaxBidPrice;
    private Long currentMaxBidUserId;

    public BidUpdateMessage(Long auctionId, Long currentMaxBidPrice, Long currentMaxBidUserId) {
        this.auctionId = auctionId;
        this.currentMaxBidPrice = currentMaxBidPrice;
        this.currentMaxBidUserId = currentMaxBidUserId;
    }

    public Long getAuctionId() {
        return auctionId;
    }

    public void setAuctionId(Long auctionId) {
        this.auctionId = auctionId;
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
}

