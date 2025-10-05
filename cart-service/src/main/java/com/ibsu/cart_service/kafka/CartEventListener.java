package com.ibsu.cart_service.kafka;

import com.ibsu.cart_service.repository.CartItemRepository;
import com.ibsu.common.event.ItemsReservedEvent;
import com.ibsu.common.event.ItemDeletedEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CartEventListener {
    private static final Logger LOGGER = LoggerFactory.getLogger(CartEventListener.class);
    private final CartItemRepository cartItemRepository;

    public CartEventListener(CartItemRepository cartItemRepository) {
        this.cartItemRepository = cartItemRepository;
    }

    @KafkaListener(topics = "item.deleted")
    @CacheEvict(value = "itemPreviews", key = "#itemDeletedEvent.itemId")
    @Transactional
    public void handleItemDeleted(ItemDeletedEvent itemDeletedEvent) {
        LOGGER.info("Received item.deleted event for itemId: {}", itemDeletedEvent.getItemId());
        cartItemRepository.deleteByItemId(Long.parseLong(itemDeletedEvent.getItemId()));
    }

    @KafkaListener(topics = "user.deleted")
    @Transactional
    public void handleUserDeleted(String userId) {
        LOGGER.info("Received user.deleted event for userId: {}", userId);
        cartItemRepository.deleteByUserId(Long.parseLong(userId));
    }

    @KafkaListener(topics = "items.deleted")
    @Transactional
    public void handleItemsDeleted(List<String> itemIds) {
        LOGGER.info("Received items.deleted event for itemIds: {}", itemIds);
        cartItemRepository.deleteAllById(itemIds.stream().map(Long::parseLong).toList());
    }

    @KafkaListener(topics = "${kafka.topic.user-deactivated}")
    @Transactional
    public void handleUserDeactivated(String userId) {
        LOGGER.info("Received user.deactivated event for userId: {}", userId);
        cartItemRepository.deleteByUserId(Long.parseLong(userId));
    }

    @KafkaListener(topics = "items.reserved")
    @Transactional
    public void handleItemsReserved(ItemsReservedEvent itemsReservedEvent) {
        List<Long> itemIds = itemsReservedEvent.getItemIds();
        LOGGER.info("Received items.reserved event for itemIds: {}", itemIds);
        cartItemRepository.deleteByItemIdIn(itemIds);
    }
}
