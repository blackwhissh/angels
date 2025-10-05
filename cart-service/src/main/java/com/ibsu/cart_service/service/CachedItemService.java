package com.ibsu.cart_service.service;

import com.ibsu.cart_service.client.ItemClient;
import com.ibsu.common.dto.ItemPreviewDTO;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

@Service
public class CachedItemService {

    private final ItemClient itemClient;

    public CachedItemService(ItemClient itemClient) {
        this.itemClient = itemClient;
    }

    @Cacheable(value = "itemPreviews", key = "#itemId")
    public ItemPreviewDTO getItemById(Long itemId) {
        return itemClient.getItemById(itemId);
    }
}

