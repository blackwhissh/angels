package com.ibsu.item_service.client;

import com.ibsu.item_service.config.FeignClientConfig;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "artist-service", configuration = FeignClientConfig.class)
public interface ArtistClient {

    @GetMapping("/api/artist/exists")
    boolean checkArtistExists(@RequestParam("artistName") String artistName);

}
