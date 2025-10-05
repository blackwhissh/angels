package com.ibsu.auction_service.model;

import com.ibsu.common.enums.AuctionStatus;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "auction")
public class Auction {
    @Id
    @SequenceGenerator(name = "auction_id_seq", sequenceName = "auction_id_seq", allocationSize = 1)
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "auction_id_seq")
    private Long auctionId;

    @Column(name = "item_id", nullable = false)
    private Long itemId;

    @Column(name = "artist_ka")
    private String artistKa;

    @Column(name = "artist_en")
    private String artistEn;

    @Column(name = "title_en")
    private String titleEn;

    @Column(name = "title_ka")
    private String titleKa;

    @Column(name = "description_en")
    private String descriptionEn;

    @Column(name = "description_ka")
    private String descriptionKa;

    private String imageUrl;
    // Timing
    @Column(name = "start_time", nullable = false)
    private LocalDateTime startTime;

    @Column(name = "end_time", nullable = false)
    private LocalDateTime endTime;

    // Pricing setup
    @Column(name = "start_price", nullable = false)
    private Long startPrice;

    @Column(name = "reserve_price")
    private Long reservePrice;

    @Column(name = "bid_increment", nullable = false)
    private Long bidIncrement;

    // Auction lifecycle
    @Enumerated(EnumType.STRING)
    @Column(name = "auction_status", nullable = false, length = 20)
    private AuctionStatus auctionStatus;

    // Current state (updated on each valid bid)
    @Column(name = "current_max_bid_price")
    private Long currentMaxBidPrice;

    @Column(name = "current_max_bid_user_id")
    private Long currentMaxBidUserId;

    // Winner info (finalized when auction ends)
    @Column(name = "winner_user_id")
    private Long winnerUserId;

    @Column(name = "final_price")
    private Long finalPrice;

    // Metadata
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    @Version
    private Long version;

    @PrePersist
    public void prePersist() {
        if (createdAt == null) createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    public void preUpdate() {
        updatedAt = LocalDateTime.now();
    }


    public Auction() {
    }

    public Long getAuctionId() {
        return auctionId;
    }

    public void setAuctionId(Long auctionId) {
        this.auctionId = auctionId;
    }

    public Long getItemId() {
        return itemId;
    }

    public void setItemId(Long itemId) {
        this.itemId = itemId;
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

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public Long getVersion() {
        return version;
    }

    public void setVersion(Long version) {
        this.version = version;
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

    @Override
    public String toString() {
        return "Auction{" +
                "auctionId=" + auctionId +
                ", itemId=" + itemId +
                ", artistKa='" + artistKa + '\'' +
                ", artistEn='" + artistEn + '\'' +
                ", titleEn='" + titleEn + '\'' +
                ", titleKa='" + titleKa + '\'' +
                ", descriptionEn='" + descriptionEn + '\'' +
                ", descriptionKa='" + descriptionKa + '\'' +
                ", imageUrl='" + imageUrl + '\'' +
                ", startTime=" + startTime +
                ", endTime=" + endTime +
                ", startPrice=" + startPrice +
                ", reservePrice=" + reservePrice +
                ", bidIncrement=" + bidIncrement +
                ", auctionStatus=" + auctionStatus +
                ", currentMaxBidPrice=" + currentMaxBidPrice +
                ", currentMaxBidUserId=" + currentMaxBidUserId +
                ", winnerUserId=" + winnerUserId +
                ", finalPrice=" + finalPrice +
                ", createdAt=" + createdAt +
                ", updatedAt=" + updatedAt +
                ", version=" + version +
                '}';
    }
}
