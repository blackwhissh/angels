package com.ibsu.cart_service.client;

import com.ibsu.cart_service.config.FeignClientConfig;
import com.ibsu.common.dto.ItemPreviewDTO;
import com.ibsu.common.enums.ItemStatusEnum;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "item-service", configuration = FeignClientConfig.class)
public interface ItemClient {

    @GetMapping("/api/item/get/{itemId}")
    ItemPreviewDTO getItemById(@PathVariable("itemId") Long itemId);

    @GetMapping("/api/item/internal/item/{itemId}/status")
    ItemStatusEnum getItemStatus(@PathVariable("itemId") Long itemId);

}
