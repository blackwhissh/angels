package com.ibsu.common.dto;

import com.ibsu.common.enums.AuctionStatus;

import java.io.Serializable;
import java.time.LocalDateTime;

public class AuctionCacheEntry implements Serializable {

    private Long auctionId;
    private Long currentMaxBidPrice;
    private Long currentMaxBidUserId;
    private AuctionStatus auctionStatus;
    private LocalDateTime endTime;
    private Long bidIncrement;
    private Long startPrice;
    private Long version;

    public AuctionCacheEntry() {
    }

    public AuctionCacheEntry(Long auctionId,
                             Long currentMaxBidPrice,
                             Long currentMaxBidUserId,
                             AuctionStatus auctionStatus,
                             LocalDateTime endTime,
                             Long bidIncrement,
                             Long startPrice,
                             Long version) {
        this.auctionId = auctionId;
        this.currentMaxBidPrice = currentMaxBidPrice;
        this.currentMaxBidUserId = currentMaxBidUserId;
        this.auctionStatus = auctionStatus;
        this.endTime = endTime;
        this.bidIncrement = bidIncrement;
        this.startPrice = startPrice;
        this.version = version;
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

    public AuctionStatus getAuctionStatus() {
        return auctionStatus;
    }

    public void setAuctionStatus(AuctionStatus auctionStatus) {
        this.auctionStatus = auctionStatus;
    }

    public LocalDateTime getEndTime() {
        return endTime;
    }

    public void setEndTime(LocalDateTime endTime) {
        this.endTime = endTime;
    }

    public Long getBidIncrement() {
        return bidIncrement;
    }

    public void setBidIncrement(Long bidIncrement) {
        this.bidIncrement = bidIncrement;
    }

    public Long getStartPrice() {
        return startPrice;
    }

    public void setStartPrice(Long startPrice) {
        this.startPrice = startPrice;
    }

    public Long getVersion() {
        return version;
    }

    public void setVersion(Long version) {
        this.version = version;
    }
}

