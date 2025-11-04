package com.ibsu.item_service.client;

import com.ibsu.common.enums.AuctionStatus;
import com.ibsu.item_service.config.FeignClientConfig;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "auction-service", configuration = FeignClientConfig.class)
public interface AuctionClient {
    @GetMapping("/api/auctions/internal/item/{itemId}/auction-status")
    AuctionStatus getAuctionStatusByItemId(@PathVariable("itemId") Long itemId);

    @DeleteMapping("/api/auctions/internal/item/{itemId}/auction")
    void deleteAuctionByItemId(@PathVariable("itemId") Long itemId);
}
