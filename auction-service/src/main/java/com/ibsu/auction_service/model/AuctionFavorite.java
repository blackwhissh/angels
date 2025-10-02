package com.ibsu.auction_service.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "auction_favorite", 
       uniqueConstraints = @UniqueConstraint(columnNames = {"auction_id", "user_id"}))
public class AuctionFavorite {
    
    @Id
    @SequenceGenerator(name = "auction_favorite_id_seq", sequenceName = "auction_favorite_id_seq", allocationSize = 1)
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "auction_favorite_id_seq")
    private Long id;
    
    @Column(name = "auction_id", nullable = false)
    private Long auctionId;
    
    @Column(name = "user_id", nullable = false)
    private Long userId;
    
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
    
    public AuctionFavorite() {
    }
    
    public AuctionFavorite(Long auctionId, Long userId) {
        this.auctionId = auctionId;
        this.userId = userId;
    }
    
    @PrePersist
    public void prePersist() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public Long getAuctionId() {
        return auctionId;
    }
    
    public void setAuctionId(Long auctionId) {
        this.auctionId = auctionId;
    }
    
    public Long getUserId() {
        return userId;
    }
    
    public void setUserId(Long userId) {
        this.userId = userId;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}

