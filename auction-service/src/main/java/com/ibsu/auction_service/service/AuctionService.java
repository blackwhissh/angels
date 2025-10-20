package com.ibsu.auction_service.service;

import com.ibsu.auction_service.dto.CreateAuctionDTO;
import com.ibsu.auction_service.dto.UpdateAuctionDTO;
import com.ibsu.auction_service.exceptions.*;
import com.ibsu.auction_service.model.Auction;
import com.ibsu.auction_service.model.Bid;
import com.ibsu.auction_service.repository.AuctionRepository;
import com.ibsu.auction_service.repository.BidRepository;
import com.ibsu.auction_service.utils.AuctionCacheMapper;
import com.ibsu.common.dto.*;
import com.ibsu.common.enums.AuctionStatus;
import com.ibsu.common.exceptions.CouldNotAcquireLockException;
import jakarta.persistence.OptimisticLockException;
import jakarta.persistence.criteria.Predicate;
import org.redisson.api.RLock;
import org.redisson.api.RedissonClient;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.TimeUnit;

@Service
public class AuctionService {
    private static final Logger LOGGER = LoggerFactory.getLogger(AuctionService.class);
    private final AuctionRepository auctionRepository;
    private final Clock clock;
    private final RedissonClient redissonClient;
    private final RedisTemplate<String, AuctionCacheEntry> auctionRedisTemplate;
    private final SimpMessagingTemplate messagingTemplate;
    private final Duration auctionCacheTTL = Duration.ofMinutes(10);
    
    @Autowired
    private AuctionFavoriteService favoriteService;
    
    @Autowired
    private BidService bidService;
    
    @Autowired
    private BidRepository bidRepository;
    


    public AuctionService(AuctionRepository auctionRepository, Clock clock, RedissonClient redissonClient,
                          RedisTemplate<String, AuctionCacheEntry> auctionRedisTemplate,
                          SimpMessagingTemplate messagingTemplate) {
        this.auctionRepository = auctionRepository;
        this.clock = clock;
        this.redissonClient = redissonClient;
        this.auctionRedisTemplate = auctionRedisTemplate;
        this.messagingTemplate = messagingTemplate;
    }

    public Page<AuctionResponseDTO> getAllAuctions(Pageable pageable,
                                                   String artist,
                                                   String medium,
                                                   String lang,
                                                   Double minPrice,
                                                   Double maxPrice,
                                                   AuctionStatus auctionStatus) {
        LOGGER.info("Getting all auctions with filters");

        Page<Auction> auctions = auctionRepository.findAll((root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (auctionStatus != null) {
                predicates.add(cb.equal(root.get("auctionStatus"),
                        auctionStatus));
            }

            // Artist filter
            if (artist != null && !artist.isEmpty()) {
                if ("ka".equalsIgnoreCase(lang)) {
                    predicates.add(cb.equal(root.get("artistKa"), artist));
                } else {
                    predicates.add(cb.equal(root.get("artistEn"), artist));
                }
            }

            // Medium filter
            if (medium != null && !medium.isEmpty()) {
                predicates.add(cb.equal(root.get("medium"), medium));
            }

            // Price filters
            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("price"), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("price"), maxPrice));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        }, pageable);

        // Convert Page<Auction> -> Page<AuctionResponseDTO>
        return auctions.map(this::mapToResponseDTO);
    }


    public AuctionResponseDTO getAuctionById(Long auctionId) {
        LOGGER.info("Getting auction by id: {}", auctionId);
        return mapToResponseDTO(
                auctionRepository.findById(auctionId).orElseThrow(AuctionNotFoundException::new)
        );
    }

    @Transactional
    public BidResponseDTO safePlaceBid(Long auctionId, Long userId, long bidAmount) {
        LOGGER.info("Trying to safe place bid: {} by user: {} for auction: {}", bidAmount, userId, auctionId);
        String lockKey = "lock:auction:" + auctionId;
        RLock lock = redissonClient.getLock(lockKey);
        boolean locked = false;

        try {
            // Try to acquire distributed lock
            locked = lock.tryLock(500, 15000, TimeUnit.MILLISECONDS);
            if (!locked) {
                LOGGER.error("Failed to acquire lock for auction: {}", auctionId);
                throw new CouldNotAcquireLockException("Server busy. Please retry.");
            }

            // Load auction from DB (authoritative)
            Auction auction = auctionRepository.findById(auctionId)
                    .orElseThrow(AuctionNotFoundException::new);

            // Validate bid
            validateBid(auction, bidAmount);

            // Apply update
            applyBid(auction, userId, bidAmount);

            // Save to DB with optimistic lock
            try {
                auctionRepository.save(auction);
            } catch (OptimisticLockException ole) {
                // Evict cache if DB update failed
                auctionRedisTemplate.delete("auction:" + auctionId);
                throw new AnotherBidWasPlacedException("Another bid was placed just before yours. Please try again.");
            }

            // Update cache
            updateCache(auction);

            // Notify via WebSocket
            notifyBidUpdate(auctionId, bidAmount, userId);

            long minNextBid = bidAmount + auction.getBidIncrement();
            return new BidResponseDTO(auctionId, bidAmount, userId, "Bid placed successfully", minNextBid, auction.getAuctionStatus());

        } catch (InterruptedException ie) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Interrupted while placing bid", ie);
        } finally {
            if (locked && lock.isHeldByCurrentThread()) {
                lock.unlock();
            }
        }
    }

    // ------------------ PRIVATE HELPERS ------------------

    private void validateBid(Auction auction, long bidAmount) {
        LocalDateTime now = LocalDateTime.now(clock);

        if (!AuctionStatus.ACTIVE.equals(auction.getAuctionStatus())) {
            throw new AuctionInactiveException("Auction not active");
        }

        if (!auction.getEndTime().isAfter(now)) {
            throw new AuctionAlreadyEndedException("Auction already ended");
        }

        long current = auction.getCurrentMaxBidPrice() != null ? auction.getCurrentMaxBidPrice() : auction.getStartPrice();

        if (bidAmount <= current) {
            throw new LowerBidException("Bid must be higher than current max bid: " + current);
        }

        long increment = auction.getBidIncrement();
        long diff = bidAmount - current;
        if (diff % increment != 0) {
            throw new BidIncrementMismatchException("Bid must be multiple of increment: " + increment);
        }
    }

    private void applyBid(Auction auction, Long userId, long bidAmount) {
        auction.setCurrentMaxBidPrice(bidAmount);
        auction.setCurrentMaxBidUserId(userId);
        auction.setUpdatedAt(LocalDateTime.now(clock));
    }

    private void updateCache(Auction auction) {
        AuctionCacheEntry cacheEntry = AuctionCacheMapper.fromEntity(auction);
        auctionRedisTemplate.opsForValue().set("auction:" + auction.getAuctionId(), cacheEntry, auctionCacheTTL);
    }

    private void notifyBidUpdate(Long auctionId, long bidAmount, Long userId) {
        BidUpdateMessage update = new BidUpdateMessage(auctionId, bidAmount, userId);
        messagingTemplate.convertAndSend("/topic/auctions/" + auctionId, update);
    }



    private AuctionResponseDTO mapToResponseDTO(Auction auction) {
        ItemPreviewDTO item = new ItemPreviewDTO();
        item.setItemId(auction.getItemId());
        item.setTitleEn(auction.getTitleEn());
        item.setTitleKa(auction.getTitleKa());
        item.setDescriptionEn(auction.getDescriptionEn());
        item.setDescriptionKa(auction.getDescriptionKa());
        item.setPrice(auction.getStartPrice().doubleValue());
        item.setArtistEn(auction.getArtistEn());
        item.setArtistKa(auction.getArtistKa());
        item.setImageUrl(auction.getImageUrl());

        AuctionResponseDTO dto = new AuctionResponseDTO();
        dto.setAuctionId(auction.getAuctionId());
        dto.setStatus(auction.getAuctionStatus().name());
        dto.setCurrentMaxBidPrice(auction.getCurrentMaxBidPrice());
        dto.setCurrentMaxBidUserId(auction.getCurrentMaxBidUserId());
        dto.setWinnerUserId(auction.getWinnerUserId());
        dto.setFinalPrice(auction.getFinalPrice());
        dto.setStartTime(auction.getStartTime());
        dto.setEndTime(auction.getEndTime());
        dto.setItem(item);

        return dto;
    }

    /**
     * Get user's favorite auctions with pagination
     */
    @Transactional(readOnly = true)
    public Page<AuctionResponseDTO> getUserFavoriteAuctions(Long userId, Pageable pageable) {
        LOGGER.info("Getting favorite auctions for user: {}", userId);
        
        Page<Long> favoriteAuctionIds = favoriteService.getUserFavoriteAuctionIds(userId, pageable);
        
        if (favoriteAuctionIds.isEmpty()) {
            return new PageImpl<>(List.of(), pageable, 0);
        }
        
        List<Auction> auctions = auctionRepository.findAllById(favoriteAuctionIds.getContent());
        List<AuctionResponseDTO> auctionDTOs = auctions.stream()
                .map(this::mapToResponseDTO)
                .toList();
        
        return new PageImpl<>(auctionDTOs, pageable, favoriteAuctionIds.getTotalElements());
    }

    /**
     * Find auctions won by user
     */
    @Transactional(readOnly = true)
    public List<Auction> findAuctionsWonByUser(Long userId) {
        LOGGER.info("Finding auctions won by user: {}", userId);
        return auctionRepository.findAll((root, query, criteriaBuilder) -> {
            Predicate winnerPredicate = criteriaBuilder.equal(root.get("winnerUserId"), userId);
            Predicate statusPredicate = criteriaBuilder.equal(root.get("auctionStatus"), AuctionStatus.CLOSED);
            return criteriaBuilder.and(winnerPredicate, statusPredicate);
        });
    }

    /**
     * Create new auction
     */
    @Transactional
    public Auction createAuction(CreateAuctionDTO auction) {
        LOGGER.info("Creating new auction for item: {}", auction.getItemId());

        // Check if auction already exists for this item
        if (auctionRepository.existsByItemId(auction.getItemId())) {
            LOGGER.warn("Auction for item already exists: {}", auction.getItemId());
            throw new AuctionAlreadyExistsException("Auction already exists for this item");
        }
        // Note: Item status validation is now handled at the application level
        // The frontend should only allow creating auctions for FOR_AUCTION items
        // Item details are provided in the DTO from the frontend
        
        // Validate auction times
        if (auction.getStartTime().isAfter(auction.getEndTime())) {
            throw new WrongTimesException("Start time must be before end time");
        }
        

        Auction newAuction = new Auction();
        // Set initial status
        LocalDateTime now = LocalDateTime.now(clock);
        if (auction.getStartTime().isAfter(now)) {
            newAuction.setAuctionStatus(AuctionStatus.SCHEDULED);
        } else if (auction.getEndTime().isAfter(now)) {
            newAuction.setAuctionStatus(AuctionStatus.ACTIVE);
        } else {
            newAuction.setAuctionStatus(AuctionStatus.ENDED);
        }

        // Create auction entity with item details from DTO (provided by frontend)
        newAuction.setItemId(auction.getItemId());
        newAuction.setArtistEn(auction.getArtistEn());
        newAuction.setArtistKa(auction.getArtistKa());
        newAuction.setTitleEn(auction.getTitleEn());
        newAuction.setTitleKa(auction.getTitleKa());
        newAuction.setDescriptionEn(auction.getDescriptionEn());
        newAuction.setDescriptionKa(auction.getDescriptionKa());
        newAuction.setImageUrl(auction.getImageUrl());
        newAuction.setStartTime(auction.getStartTime());
        newAuction.setEndTime(auction.getEndTime());
        newAuction.setStartPrice(auction.getStartPrice());
        newAuction.setReservePrice(auction.getReservePrice());
        newAuction.setBidIncrement(auction.getBidIncrement());
        newAuction.setCurrentMaxBidPrice(auction.getStartPrice());
        
        LOGGER.info("Creating auction for item {}: Artist={}, Title={}",
                   auction.getItemId(), auction.getArtistEn(), auction.getTitleEn());
        
        return auctionRepository.save(newAuction);
    }

    /**
     * Get auction status by item ID (internal)
     */
    public AuctionStatus getAuctionStatusByItemId(Long itemId) {
        LOGGER.info("Getting auction status for item: {}", itemId);
        Optional<Auction> auction = auctionRepository.findByItemId(itemId);
        // No auction found for this item
        return auction.map(Auction::getAuctionStatus).orElseThrow(AuctionNotFoundException::new);
    }

    /**
     * Delete auction by item ID (internal)
     */
    @Transactional
    public void deleteAuctionByItemId(Long itemId) {
        LOGGER.info("Deleting auction for item: {}", itemId);
        Optional<Auction> auction = auctionRepository.findByItemId(itemId);
        if (auction.isPresent()) {
            auctionRepository.delete(auction.get());
            LOGGER.info("Successfully deleted auction for item: {}", itemId);
        } else {
            LOGGER.warn("No auction found for item: {}", itemId);
        }
    }

    /**
     * Manually close auction
     */
    @Transactional
    public void closeAuction(Long auctionId) {
        LOGGER.info("Manually closing auction: {}", auctionId);
        
        Auction auction = auctionRepository.findById(auctionId)
                .orElseThrow(AuctionNotFoundException::new);
        
        if (auction.getAuctionStatus() == AuctionStatus.CLOSED) {
            LOGGER.info("Auction {} is already closed", auctionId);
            return;
        }
        
        // Set winner and final price if there were bids
        if (auction.getCurrentMaxBidUserId() != null) {
            auction.setWinnerUserId(auction.getCurrentMaxBidUserId());
            auction.setFinalPrice(auction.getCurrentMaxBidPrice());
        }
        
        auction.setAuctionStatus(AuctionStatus.CLOSED);
        auction.setUpdatedAt(LocalDateTime.now(clock));
        
        auctionRepository.save(auction);
        
        // Clear cache
        auctionRedisTemplate.delete("auction:" + auctionId);
        
        LOGGER.info("Auction {} closed successfully", auctionId);
    }

    /**
     * Delete auction and all related data
     */
    @Transactional
    public void deleteAuction(Long auctionId) {
        LOGGER.info("Deleting auction: {}", auctionId);
        
        Auction auction = auctionRepository.findById(auctionId)
                .orElseThrow(AuctionNotFoundException::new);
        
        // Check if auction can be deleted (only if not closed/ended)
        if (auction.getAuctionStatus() == AuctionStatus.ENDED) {
            LOGGER.warn("Auction {} is already ENDED, can not be deleted", auctionId);
            throw new AuctionCanNotBeDeletedException("Cannot delete ended auction. Auction has already been finalized.");
        }
        
        // Delete all related bids
        List<Bid> bids = bidService.getBidsForAuction(auctionId);
        if (!bids.isEmpty()) {
            LOGGER.info("Deleting {} bids for auction {}", bids.size(), auctionId);
            bidRepository.deleteAll(bids);
        }
        
        // Delete all favorites
        List<Long> favoriteUserIds = favoriteService.getUsersWhoFavorited(auctionId);
        if (!favoriteUserIds.isEmpty()) {
            LOGGER.info("Deleting {} favorites for auction {}", favoriteUserIds.size(), auctionId);
            // Delete each favorite individually since there's no bulk delete method
            for (Long userId : favoriteUserIds) {
                favoriteService.removeFromFavorites(auctionId, userId);
            }
        }
        
        // Clear cache
        auctionRedisTemplate.delete("auction:" + auctionId);
        
        // Delete the auction
        auctionRepository.delete(auction);
        
        LOGGER.info("Auction {} deleted successfully", auctionId);
    }

    /**
     * Get all auctions for admin management
     */
    @Transactional(readOnly = true)
    public Page<AuctionResponseDTO> getAllAuctionsForAdmin(Pageable pageable) {
        LOGGER.info("Getting all auctions for admin management");
        
        Page<Auction> auctions = auctionRepository.findAll(pageable);
        return auctions.map(this::mapToResponseDTO);
    }

    /**
     * Update auction
     */
    @Transactional
    public Auction updateAuction(Long auctionId, UpdateAuctionDTO updateDTO) {
        LOGGER.info("Updating auction: {}", auctionId);
        
        Auction auction = auctionRepository.findById(auctionId)
                .orElseThrow(AuctionNotFoundException::new);
        
        // Validate that auction times are logical
        if (updateDTO.getStartTime() != null && updateDTO.getEndTime() != null) {
            if (updateDTO.getStartTime().isAfter(updateDTO.getEndTime())) {
                throw new WrongTimesException("Start time must be before end time");
            }
        }
        
        // Update fields if provided
        if (updateDTO.getStartPrice() != null) {
            auction.setStartPrice(updateDTO.getStartPrice());
        }
        if (updateDTO.getReservePrice() != null) {
            auction.setReservePrice(updateDTO.getReservePrice());
        }
        if (updateDTO.getBidIncrement() != null) {
            auction.setBidIncrement(updateDTO.getBidIncrement());
        }
        if (updateDTO.getStartTime() != null) {
            auction.setStartTime(updateDTO.getStartTime());
        }
        if (updateDTO.getEndTime() != null) {
            auction.setEndTime(updateDTO.getEndTime());
        }
        if (updateDTO.getAuctionStatus() != null) {
            auction.setAuctionStatus(updateDTO.getAuctionStatus());
        }
        if (updateDTO.getDescriptionEn() != null) {
            auction.setDescriptionEn(updateDTO.getDescriptionEn());
        }
        if (updateDTO.getDescriptionKa() != null) {
            auction.setDescriptionKa(updateDTO.getDescriptionKa());
        }
        
        auction.setUpdatedAt(LocalDateTime.now(clock));
        
        // Clear cache when auction is updated
        auctionRedisTemplate.delete("auction:" + auctionId);
        
        return auctionRepository.save(auction);
    }
}
