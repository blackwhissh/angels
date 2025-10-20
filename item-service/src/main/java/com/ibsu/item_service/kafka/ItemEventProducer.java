package com.ibsu.item_service.kafka;

import com.ibsu.common.event.ItemDeletedEvent;
import com.ibsu.common.event.AuctionDeletionEvent;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
public class ItemEventProducer {
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public ItemEventProducer(KafkaTemplate<String, Object> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public void sendItemDeletedEvent(ItemDeletedEvent itemDeletedEvent) {
        String itemRemovedTopic = "item.deleted";
        kafkaTemplate.send(itemRemovedTopic, itemDeletedEvent);
    }

    public void sendAuctionDeletionEvent(AuctionDeletionEvent auctionDeletionEvent) {
        String auctionDeletionTopic = "auction.deletion";
        kafkaTemplate.send(auctionDeletionTopic, auctionDeletionEvent);
    }

}
