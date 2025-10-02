package com.ibsu.auction_service.repository;

import com.ibsu.auction_service.model.Auction;
import com.ibsu.common.enums.AuctionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface AuctionRepository extends JpaRepository<Auction, Long> , JpaSpecificationExecutor<Auction> {
    List<Auction> findByAuctionStatusAndEndTimeBefore(AuctionStatus status, LocalDateTime endTime);
    Optional<Auction> findByItemId(Long itemId);
    List<Auction> findByAuctionStatus(AuctionStatus status);
    boolean existsByItemId(Long itemId);

    Optional<Auction> findByAuctionIdAndAuctionStatus(Long auctionId, AuctionStatus auctionStatus);
}
