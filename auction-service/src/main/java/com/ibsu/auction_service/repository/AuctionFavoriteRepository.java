package com.ibsu.auction_service.repository;

import com.ibsu.auction_service.model.AuctionFavorite;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AuctionFavoriteRepository extends JpaRepository<AuctionFavorite, Long> {
    
    /**
     * Find favorite by auction ID and user ID
     */
    Optional<AuctionFavorite> findByAuctionIdAndUserId(Long auctionId, Long userId);
    
    /**
     * Check if auction is favorited by user
     */
    boolean existsByAuctionIdAndUserId(Long auctionId, Long userId);
    
    /**
     * Get all favorite auction IDs for a user
     */
    @Query("SELECT af.auctionId FROM AuctionFavorite af WHERE af.userId = :userId")
    List<Long> findAuctionIdsByUserId(@Param("userId") Long userId);
    
    /**
     * Get paginated favorite auction IDs for a user
     */
    @Query("SELECT af.auctionId FROM AuctionFavorite af WHERE af.userId = :userId ORDER BY af.createdAt DESC")
    Page<Long> findAuctionIdsByUserIdPageable(@Param("userId") Long userId, Pageable pageable);
    
    /**
     * Count favorites for an auction
     */
    long countByAuctionId(Long auctionId);
    
    /**
     * Delete favorite by auction ID and user ID
     */
    void deleteByAuctionIdAndUserId(Long auctionId, Long userId);
    
    /**
     * Get all users who favorited an auction
     */
    @Query("SELECT af.userId FROM AuctionFavorite af WHERE af.auctionId = :auctionId")
    List<Long> findUserIdsByAuctionId(@Param("auctionId") Long auctionId);
}

