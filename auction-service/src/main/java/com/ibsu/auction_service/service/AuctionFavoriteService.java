package com.ibsu.auction_service.service;

import com.ibsu.auction_service.model.AuctionFavorite;
import com.ibsu.auction_service.repository.AuctionFavoriteRepository;
import com.ibsu.auction_service.repository.AuctionRepository;
import com.ibsu.auction_service.exceptions.AuctionNotFoundException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class AuctionFavoriteService {
    
    private static final Logger LOGGER = LoggerFactory.getLogger(AuctionFavoriteService.class);
    
    private final AuctionFavoriteRepository favoriteRepository;
    private final AuctionRepository auctionRepository;
    
    public AuctionFavoriteService(AuctionFavoriteRepository favoriteRepository, 
                                AuctionRepository auctionRepository) {
        this.favoriteRepository = favoriteRepository;
        this.auctionRepository = auctionRepository;
    }
    
    /**
     * Add auction to user's favorites
     */
    public boolean addToFavorites(Long auctionId, Long userId) {
        LOGGER.info("Adding auction {} to favorites for user {}", auctionId, userId);
        
        // Verify auction exists
        if (!auctionRepository.existsById(auctionId)) {
            throw new AuctionNotFoundException();
        }
        
        // Check if already favorited
        if (favoriteRepository.existsByAuctionIdAndUserId(auctionId, userId)) {
            LOGGER.info("Auction {} is already in favorites for user {}", auctionId, userId);
            return false;
        }
        
        // Add to favorites
        AuctionFavorite favorite = new AuctionFavorite(auctionId, userId);
        favoriteRepository.save(favorite);
        
        LOGGER.info("Successfully added auction {} to favorites for user {}", auctionId, userId);
        return true;
    }
    
    /**
     * Remove auction from user's favorites
     */
    public boolean removeFromFavorites(Long auctionId, Long userId) {
        LOGGER.info("Removing auction {} from favorites for user {}", auctionId, userId);
        
        if (!favoriteRepository.existsByAuctionIdAndUserId(auctionId, userId)) {
            LOGGER.info("Auction {} is not in favorites for user {}", auctionId, userId);
            return false;
        }
        
        favoriteRepository.deleteByAuctionIdAndUserId(auctionId, userId);
        
        LOGGER.info("Successfully removed auction {} from favorites for user {}", auctionId, userId);
        return true;
    }
    
    /**
     * Toggle favorite status for an auction
     */
    public boolean toggleFavorite(Long auctionId, Long userId) {
        if (favoriteRepository.existsByAuctionIdAndUserId(auctionId, userId)) {
            removeFromFavorites(auctionId, userId);
            return false; // Removed from favorites
        } else {
            addToFavorites(auctionId, userId);
            return true; // Added to favorites
        }
    }
    
    /**
     * Check if auction is favorited by user
     */
    @Transactional(readOnly = true)
    public boolean isFavorited(Long auctionId, Long userId) {
        return favoriteRepository.existsByAuctionIdAndUserId(auctionId, userId);
    }
    
    /**
     * Get all favorite auction IDs for a user
     */
    @Transactional(readOnly = true)
    public List<Long> getUserFavoriteAuctionIds(Long userId) {
        return favoriteRepository.findAuctionIdsByUserId(userId);
    }
    
    /**
     * Get paginated favorite auction IDs for a user
     */
    @Transactional(readOnly = true)
    public Page<Long> getUserFavoriteAuctionIds(Long userId, Pageable pageable) {
        return favoriteRepository.findAuctionIdsByUserIdPageable(userId, pageable);
    }
    
    /**
     * Get favorite count for an auction
     */
    @Transactional(readOnly = true)
    public long getFavoriteCount(Long auctionId) {
        return favoriteRepository.countByAuctionId(auctionId);
    }
    
    /**
     * Get all users who favorited an auction
     */
    @Transactional(readOnly = true)
    public List<Long> getUsersWhoFavorited(Long auctionId) {
        return favoriteRepository.findUserIdsByAuctionId(auctionId);
    }
}

