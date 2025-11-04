package com.ibsu.item_service.controller;

import com.ibsu.common.dto.ImagePreview;
import com.ibsu.common.dto.ItemPreviewDTO;
import com.ibsu.common.enums.ItemStatusEnum;
import com.ibsu.item_service.client.ArtistClient;
import com.ibsu.item_service.dto.AddItemDTO;
import com.ibsu.item_service.dto.UpdateItemDTO;
import com.ibsu.item_service.service.ItemService;
import com.ibsu.item_service.model.Item;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/item")
public class ItemController {
    private final ItemService itemService;
    private final SimpMessagingTemplate messagingTemplate;
    private final ArtistClient artistClient;

    public ItemController(ItemService itemService, SimpMessagingTemplate messagingTemplate, ArtistClient artistClient) {
        this.itemService = itemService;
        this.messagingTemplate = messagingTemplate;
        this.artistClient = artistClient;
    }

    @GetMapping("/get/{itemId}")
    public ResponseEntity<ItemPreviewDTO> getItem(@PathVariable @Positive(message = "Item ID must be positive") Long itemId) {
        return ResponseEntity.ok(mapToDto(itemService.getItemById(itemId)));
    }

    @GetMapping("/details/{itemId}")
    public ResponseEntity<Item> getItemDetails(@PathVariable @Positive(message = "Item ID must be positive") Long itemId) {
        return ResponseEntity.ok(itemService.getItemById(itemId));
    }

    @GetMapping("/get-all")
    public ResponseEntity<Page<Item>> getAllAvailableItems(
            @PageableDefault(page = 0, size = 9, sort = "publishDate", direction = Sort.Direction.DESC)
            Pageable pageable,
            @RequestParam(required = false) String artist,
            @RequestParam(required = false, defaultValue = "en") String lang,
            @RequestParam(required = false) String medium,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice
    ) {
        return ResponseEntity.ok(
                itemService.getAllAvailableItems(pageable, artist, lang, medium, minPrice, maxPrice)
        );
    }

    @GetMapping("/get-all-by-artist")
    public ResponseEntity<Page<ImagePreview>> getAllByArtist(
            @RequestParam("artistEn") String artist,
            @PageableDefault(page = 0, size = 5, sort = "publishDate", direction = Sort.Direction.DESC)
            Pageable pageable) {

        return ResponseEntity.ok(itemService.getImagesByArtist(pageable, artist));

    }

    @GetMapping("/get-all-by-artist-full")
    public ResponseEntity<Page<Item>> getAllByArtistFull(
            @RequestParam("artistEn") String artist,
            @RequestParam(required = false, defaultValue = "en") String lang,
            @PageableDefault(page = 0, size = 12, sort = "publishDate", direction = Sort.Direction.DESC)
            Pageable pageable) {

        return ResponseEntity.ok(itemService.getItemsByArtist(pageable, artist, lang));
    }


    @GetMapping("/artists/{lang}")
    public ResponseEntity<List<String>> getAllArtists(@PathVariable String lang) {
        return ResponseEntity.ok(itemService.getAllArtists(lang));
    }

    @GetMapping("/mediums")
    public ResponseEntity<List<String>> getAllMediums() {
        return ResponseEntity.ok(itemService.getAllMediums());
    }


    @GetMapping("/admin/items")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Page<Item>> getAllItems(
            @PageableDefault(page = 0, size = 9, sort = "publishDate", direction = Sort.Direction.DESC)
            Pageable pageable) {
        return ResponseEntity.ok(itemService.getAllItems(pageable));
    }

    @GetMapping("/admin/items/by-status")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Page<Item>> getItemsByStatus(
            @RequestParam ItemStatusEnum status,
            @PageableDefault(page = 0, size = 1000, sort = "publishDate", direction = Sort.Direction.DESC)
            Pageable pageable) {
        return ResponseEntity.ok(itemService.getItemsByStatus(status, pageable));
    }

    @DeleteMapping("/admin/delete-items")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> deleteItems(@Valid @RequestBody List<@Positive(message = "Item ID must be positive") Long> itemId) {
        itemService.deleteItems(itemId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/admin/delete")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> deleteItem(@RequestParam @Positive(message = "Item ID must be positive") Long itemId) {
        itemService.deleteItem(itemId);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping(value = "/admin/update", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<Item> updateItem(@RequestParam("id") Long itemId, @Valid @ModelAttribute UpdateItemDTO updateItemDTO) {
        return ResponseEntity.ok(itemService.updateItemById(
                itemId, updateItemDTO.titleEn(), updateItemDTO.titleKa(), updateItemDTO.descriptionEn(), updateItemDTO.descriptionKa(), updateItemDTO.price(),
                updateItemDTO.artistEn(), updateItemDTO.artistKa(), updateItemDTO.size(), updateItemDTO.mediumId(), updateItemDTO.imageFile(),
                updateItemDTO.paintedDate(), updateItemDTO.itemStatus()
        ));
    }

    @PostMapping(value = "/admin/add", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ItemPreviewDTO addItem(@Valid @ModelAttribute AddItemDTO addItemDTO) {
        boolean artistExists = artistClient.checkArtistExists(addItemDTO.getArtistEn());
        if (!artistExists) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid artist name");
        }
        Item saved = itemService.addItem(
                addItemDTO.getTitleEn(), addItemDTO.getTitleKa(), addItemDTO.getDescriptionEn(), addItemDTO.getDescriptionKa(), addItemDTO.getSize(),
                addItemDTO.getMediumId(), addItemDTO.getPrice(), addItemDTO.getImageFile(), addItemDTO.getPaintedDate(),
                addItemDTO.getArtistEn(), addItemDTO.getArtistKa(), addItemDTO.getArtistId(),addItemDTO.getItemStatus()
        );

        ItemPreviewDTO dto = mapToDto(saved);
        messagingTemplate.convertAndSend("/topic/items", dto);
        return dto;
    }

    @GetMapping("/admin/check")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> checkAdminStatus() {
        // If this endpoint is accessible, user is admin
        return ResponseEntity.ok("Admin access confirmed for item service");
    }

    @GetMapping("/get-by-ids")
    public ResponseEntity<List<ItemPreviewDTO>> getItemsByIds(@Valid @RequestBody List<@Positive(message = "Item ID must be positive") Long> itemIds) {
        List<ItemPreviewDTO> itemPreviewDTOS = new ArrayList<>();
        for (Long itemId : itemIds) {
            itemPreviewDTOS.add(mapToDto(itemService.getItemById(itemId)));
        }
        return ResponseEntity.ok(itemPreviewDTOS);
    }

    @GetMapping("/internal/item/{itemId}/status")
    public ItemStatusEnum getItemStatusInternal(@PathVariable @Positive(message = "Item ID must be positive") Long itemId) {
        return itemService.getItemStatus(itemId);
    }

    private ItemPreviewDTO mapToDto(Item item) {
        return new ItemPreviewDTO(
                item.getItemId(),
                item.getTitleEn(),
                item.getTitleKa(),
                item.getDescriptionEn(),
                item.getDescriptionKa(),
                item.getPrice(),
                item.getArtistEn(),
                item.getArtistKa(),
                item.getImageUrl()
        );
    }
}
