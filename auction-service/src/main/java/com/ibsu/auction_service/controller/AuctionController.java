package com.ibsu.auction_service.controller;

import com.ibsu.auction_service.dto.CreateAuctionDTO;
import com.ibsu.auction_service.dto.UpdateAuctionDTO;
import com.ibsu.auction_service.model.Auction;
import com.ibsu.auction_service.model.Bid;
import com.ibsu.auction_service.service.AuctionService;
import com.ibsu.auction_service.service.AuctionFavoriteService;
import com.ibsu.auction_service.service.BidService;
import com.ibsu.common.dto.AuctionResponseDTO;
import com.ibsu.common.dto.BidResponseDTO;
import com.ibsu.common.enums.AuctionStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auctions")
public class AuctionController {
    private final AuctionService auctionService;
    private final BidService bidService;
    private final AuctionFavoriteService favoriteService;

    public AuctionController(AuctionService auctionService, BidService bidService, AuctionFavoriteService favoriteService) {
        this.auctionService = auctionService;
        this.bidService = bidService;
        this.favoriteService = favoriteService;
    }

    // ------------------- PUBLIC ENDPOINTS -------------------

    @GetMapping("/get-all")
    public ResponseEntity<Page<AuctionResponseDTO>> getAllAuctions(
            @PageableDefault(page = 0, size = 9, sort = "createdAt", direction = Sort.Direction.DESC)
            Pageable pageable,
            @RequestParam(required = false) String artist,
            @RequestParam(required = false) String medium,
            @RequestParam(required = false, defaultValue = "en") String lang,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) AuctionStatus auctionStatus
            ) {
        return ResponseEntity.ok(
                auctionService.getAllAuctions(pageable, artist, medium, lang, minPrice, maxPrice, auctionStatus)
        );
    }

    /** Get auction details */
    @GetMapping("/get/{auctionId}")
    public ResponseEntity<AuctionResponseDTO> getAuction(@PathVariable Long auctionId) {
        return ResponseEntity.ok(auctionService.getAuctionById(auctionId));
    }

    /** Get all bids for an auction (audit trail, UI) */
    @GetMapping("/{auctionId}/bids")
    public ResponseEntity<List<Bid>> getAuctionBids(@PathVariable Long auctionId) {
        return ResponseEntity.ok(bidService.getBidsForAuction(auctionId));
    }

    // ------------------- USER ENDPOINTS -------------------

    /** Place a bid */
    @PostMapping("/{auctionId}/bid")
    @PreAuthorize("hasRole('ROLE_USER')")
    public ResponseEntity<BidResponseDTO> placeBid(
            @PathVariable Long auctionId,
            @RequestParam @Positive(message = "Bid amount must be positive") long bidAmount
    ) {
        Long userId = Long.parseLong(SecurityContextHolder.getContext().getAuthentication().getPrincipal().toString());

        return ResponseEntity.ok(auctionService.safePlaceBid(auctionId, userId, bidAmount));
    }

    /** Get auctions a user has won */
    @GetMapping("/user/{userId}/wins")
    @PreAuthorize("hasRole('ROLE_USER')")
    public ResponseEntity<List<Auction>> getUserWins(@PathVariable @Positive(message = "User ID must be positive") Long userId) {
        // Validate that the current user can only access their own wins
        Long currentUserId = Long.parseLong(SecurityContextHolder.getContext().getAuthentication().getPrincipal().toString());
        if (!currentUserId.equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: You can only view your own auction wins");
        }
        return ResponseEntity.ok(auctionService.findAuctionsWonByUser(userId));
    }

    // ------------------- FAVORITES ENDPOINTS -------------------

    /** Add auction to favorites */
    @PostMapping("/{auctionId}/favorite")
    @PreAuthorize("hasRole('ROLE_USER')")
    public ResponseEntity<Map<String, Object>> addToFavorites(@PathVariable Long auctionId) {
        Long userId = Long.parseLong(SecurityContextHolder.getContext().getAuthentication().getPrincipal().toString());
        
        boolean added = favoriteService.addToFavorites(auctionId, userId);
        long favoriteCount = favoriteService.getFavoriteCount(auctionId);
        
        Map<String, Object> response = new HashMap<>();
        response.put("success", added);
        response.put("isFavorited", true);
        response.put("favoriteCount", favoriteCount);
        response.put("message", added ? "Added to favorites" : "Already in favorites");
        
        return ResponseEntity.ok(response);
    }

    /** Remove auction from favorites */
    @DeleteMapping("/{auctionId}/favorite")
    @PreAuthorize("hasRole('ROLE_USER')")
    public ResponseEntity<Map<String, Object>> removeFromFavorites(@PathVariable Long auctionId) {
        Long userId = Long.parseLong(SecurityContextHolder.getContext().getAuthentication().getPrincipal().toString());
        
        boolean removed = favoriteService.removeFromFavorites(auctionId, userId);
        long favoriteCount = favoriteService.getFavoriteCount(auctionId);
        
        Map<String, Object> response = new HashMap<>();
        response.put("success", removed);
        response.put("isFavorited", false);
        response.put("favoriteCount", favoriteCount);
        response.put("message", removed ? "Removed from favorites" : "Not in favorites");
        
        return ResponseEntity.ok(response);
    }

    /** Toggle favorite status */
    @PostMapping("/{auctionId}/favorite/toggle")
    @PreAuthorize("hasRole('ROLE_USER')")
    public ResponseEntity<Map<String, Object>> toggleFavorite(@PathVariable Long auctionId) {
        Long userId = Long.parseLong(SecurityContextHolder.getContext().getAuthentication().getPrincipal().toString());
        
        boolean isFavorited = favoriteService.toggleFavorite(auctionId, userId);
        long favoriteCount = favoriteService.getFavoriteCount(auctionId);
        
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("isFavorited", isFavorited);
        response.put("favoriteCount", favoriteCount);
        response.put("message", isFavorited ? "Added to favorites" : "Removed from favorites");
        
        return ResponseEntity.ok(response);
    }

    /** Check if auction is favorited by current user */
    @GetMapping("/{auctionId}/favorite/status")
    @PreAuthorize("hasRole('ROLE_USER')")
    public ResponseEntity<Map<String, Object>> getFavoriteStatus(@PathVariable Long auctionId) {
        Long userId = Long.parseLong(SecurityContextHolder.getContext().getAuthentication().getPrincipal().toString());
        
        boolean isFavorited = favoriteService.isFavorited(auctionId, userId);
        long favoriteCount = favoriteService.getFavoriteCount(auctionId);
        
        Map<String, Object> response = new HashMap<>();
        response.put("isFavorited", isFavorited);
        response.put("favoriteCount", favoriteCount);
        
        return ResponseEntity.ok(response);
    }

    /** Get user's favorite auctions */
    @GetMapping("/favorites")
    @PreAuthorize("hasRole('ROLE_USER')")
    public ResponseEntity<Page<AuctionResponseDTO>> getUserFavoriteAuctions(
            @PageableDefault(page = 0, size = 9, sort = "createdAt", direction = Sort.Direction.DESC)
            Pageable pageable
    ) {
        Long userId = Long.parseLong(SecurityContextHolder.getContext().getAuthentication().getPrincipal().toString());
        return ResponseEntity.ok(auctionService.getUserFavoriteAuctions(userId, pageable));
    }

    // ------------------- ADMIN ENDPOINTS -------------------

    /** Create new auction (admin only) */
    @PostMapping("/create")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Auction> createAuction(@Valid @RequestBody CreateAuctionDTO auctionDTO) {
        return ResponseEntity.ok(auctionService.createAuction(auctionDTO));
    }

    /** Update auction (admin only) */
    @PutMapping("/admin/update/{auctionId}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Auction> updateAuction(@PathVariable Long auctionId, @Valid @RequestBody UpdateAuctionDTO updateDTO) {
        return ResponseEntity.ok(auctionService.updateAuction(auctionId, updateDTO));
    }

    /** Manually close auction (admin only) */
    @PostMapping("/{auctionId}/close")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<String> closeAuction(@PathVariable Long auctionId) {
        auctionService.closeAuction(auctionId);
        return ResponseEntity.ok("Auction closed");
    }

    @DeleteMapping("/{auctionId}/delete")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<String> deleteAuction(@PathVariable Long auctionId) {
        auctionService.deleteAuction(auctionId);
        return ResponseEntity.ok("Auction deleted");
    }

    /** Get all auctions for admin management */
    @GetMapping("/admin/all")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Page<AuctionResponseDTO>> getAllAuctionsForAdmin(
            @PageableDefault(page = 0, size = 20, sort = "createdAt", direction = Sort.Direction.DESC)
            Pageable pageable) {
        return ResponseEntity.ok(auctionService.getAllAuctionsForAdmin(pageable));
    }

    /** Get auction details for admin */
    @GetMapping("/admin/details/{auctionId}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<AuctionResponseDTO> getAuctionDetailsForAdmin(@PathVariable Long auctionId) {
        return ResponseEntity.ok(auctionService.getAuctionById(auctionId));
    }

    /** Get auction bids for admin */
    @GetMapping("/admin/{auctionId}/bids")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<List<Bid>> getAuctionBidsForAdmin(@PathVariable Long auctionId) {
        return ResponseEntity.ok(bidService.getBidsForAuction(auctionId));
    }

    /** Admin status check */
    @GetMapping("/admin/check")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> checkAdminStatus() {
        return ResponseEntity.ok("Admin access confirmed for auction service");
    }

    // ------------------- INTERNAL ENDPOINTS -------------------

    /** Get auction status by item ID (internal) */
    @GetMapping("/internal/item/{itemId}/auction-status")
    public ResponseEntity<AuctionStatus> getAuctionStatusByItemId(@PathVariable Long itemId) {
        return ResponseEntity.ok(auctionService.getAuctionStatusByItemId(itemId));
    }

    /** Delete auction by item ID (internal) */
    @DeleteMapping("/internal/item/{itemId}/auction")
    public ResponseEntity<String> deleteAuctionByItemId(@PathVariable Long itemId) {
        auctionService.deleteAuctionByItemId(itemId);
        return ResponseEntity.ok("Auction deleted for item: " + itemId);
    }
}
