package com.ibsu.auction_service.controller;

import com.ibsu.auction_service.model.Auction;
import com.ibsu.auction_service.model.Bid;
import com.ibsu.auction_service.service.AuctionService;
import com.ibsu.auction_service.service.BidService;
import com.ibsu.common.dto.AuctionResponseDTO;
import com.ibsu.common.dto.BidResponseDTO;
import com.ibsu.common.enums.AuctionStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/auctions")
public class AuctionController {
    private final AuctionService auctionService;
    private final BidService bidService;

    public AuctionController(AuctionService auctionService, BidService bidService) {
        this.auctionService = auctionService;
        this.bidService = bidService;
    }

    // ------------------- PUBLIC ENDPOINTS -------------------

    @GetMapping("/get-all")
    public ResponseEntity<Page<AuctionResponseDTO>> getAllAuctions(
            @PageableDefault(page = 0, size = 9, sort = "publishDate", direction = Sort.Direction.DESC)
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
    public ResponseEntity<BidResponseDTO> placeBid(
            @PathVariable Long auctionId,
            @RequestParam long bidAmount
    ) {
        Long userId = (Long) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        return ResponseEntity.ok(auctionService.safePlaceBid(auctionId, userId, bidAmount));
    }

    /** Get auctions a user has won */
    @GetMapping("/user/{userId}/wins")
    public ResponseEntity<List<Auction>> getUserWins(@PathVariable Long userId) {
        return ResponseEntity.ok(auctionService.findAuctionsWonByUser(userId));
    }

    // ------------------- ADMIN ENDPOINTS -------------------

    /** Create new auction (admin only) */
    @PostMapping
    public ResponseEntity<Auction> createAuction(@RequestBody Auction auction) {
        return ResponseEntity.ok(auctionService.createAuction(auction));
    }

    /** Manually close auction (admin only) */
    @PostMapping("/{auctionId}/close")
    public ResponseEntity<String> closeAuction(@PathVariable Long auctionId) {
        auctionService.closeAuction(auctionId);
        return ResponseEntity.ok("Auction closed");
    }
}
