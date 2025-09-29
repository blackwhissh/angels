package com.ibsu.auction_service.service;

import com.ibsu.auction_service.model.Bid;
import com.ibsu.auction_service.repository.BidRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BidService {
    private final static Logger LOGGER = LoggerFactory.getLogger(BidService.class);
    private final BidRepository bidRepository;

    public BidService(BidRepository bidRepository) {
        this.bidRepository = bidRepository;
    }

    public List<Bid> getBidsForAuction(Long auctionId) {
        LOGGER.info("Getting bids for auction {}", auctionId);
        return bidRepository.findByAuctionId(auctionId);
    }
}
