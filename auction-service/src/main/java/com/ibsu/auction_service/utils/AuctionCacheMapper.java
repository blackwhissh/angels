package com.ibsu.auction_service.utils;

import com.ibsu.auction_service.model.Auction;
import com.ibsu.common.dto.AuctionCacheEntry;

public class AuctionCacheMapper {

    public static AuctionCacheEntry fromEntity(Auction auction) {
        return new AuctionCacheEntry(
                auction.getAuctionId(),
                auction.getCurrentMaxBidPrice(),
                auction.getCurrentMaxBidUserId(),
                auction.getAuctionStatus(),
                auction.getEndTime(),
                auction.getBidIncrement(),
                auction.getStartPrice(),
                auction.getVersion()
        );
    }
}
