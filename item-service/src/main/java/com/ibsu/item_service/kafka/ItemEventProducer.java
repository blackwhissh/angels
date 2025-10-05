package com.ibsu.item_service.kafka;

import com.ibsu.common.event.ItemDeletedEvent;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
public class ItemEventProducer {
    private final KafkaTemplate<String, ItemDeletedEvent> kafkaTemplate;

    public ItemEventProducer(KafkaTemplate<String, ItemDeletedEvent> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public void sendItemDeletedEvent(ItemDeletedEvent itemDeletedEvent) {
        String itemRemovedTopic = "item.deleted";
        kafkaTemplate.send(itemRemovedTopic, itemDeletedEvent);
    }

}
