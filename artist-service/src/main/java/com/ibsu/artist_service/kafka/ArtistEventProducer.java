package com.ibsu.artist_service.kafka;

import com.ibsu.common.event.ArtistDeletedEvent;
import com.ibsu.common.event.ItemDeletedEvent;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
public class ArtistEventProducer {
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public ArtistEventProducer(KafkaTemplate<String, Object> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public void sendArtistDeletedEvent(ArtistDeletedEvent artistDeletedEvent) {
        String artistDeletedTopic = "artist.deleted";
        kafkaTemplate.send(artistDeletedTopic, artistDeletedEvent);
    }
}
