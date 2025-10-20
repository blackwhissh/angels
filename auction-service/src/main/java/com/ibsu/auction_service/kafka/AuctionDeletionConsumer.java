package com.ibsu.auction_service.kafka;

import com.ibsu.auction_service.service.AuctionService;
import com.ibsu.common.event.AuctionDeletionEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Service
public class AuctionDeletionConsumer {
    private static final Logger LOGGER = LoggerFactory.getLogger(AuctionDeletionConsumer.class);
    private final AuctionService auctionService;

    public AuctionDeletionConsumer(AuctionService auctionService) {
        this.auctionService = auctionService;
    }

    @KafkaListener(topics = "auction.deletion", groupId = "auction-service-group")
    public void handleAuctionDeletion(AuctionDeletionEvent auctionDeletionEvent) {
        LOGGER.info("Received auction deletion event: {}", auctionDeletionEvent);
        
        try {
            Long itemId = Long.parseLong(auctionDeletionEvent.getItemId());
            auctionService.deleteAuctionByItemId(itemId);
            LOGGER.info("Successfully processed auction deletion for item: {}", itemId);
        } catch (Exception e) {
            LOGGER.error("Failed to process auction deletion event: {}", auctionDeletionEvent, e);
            // In a production system, you might want to implement retry logic or dead letter queue
        }
    }
}
