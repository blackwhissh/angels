package com.ibsu.item_service.service;

import com.ibsu.common.dto.ImagePreview;
import com.ibsu.common.enums.ItemStatusEnum;
import com.ibsu.common.event.ItemDeletedEvent;
import com.ibsu.common.enums.AuctionStatus;
import com.ibsu.item_service.client.AuctionClient;
import com.ibsu.item_service.kafka.ItemEventProducer;
import com.ibsu.item_service.exception.AuctionNotClosedException;
import com.ibsu.item_service.model.Item;
import com.ibsu.item_service.repository.ItemRepository;
import com.ibsu.item_service.repository.MediumRepository;
import com.ibsu.item_service.model.Medium;
import jakarta.persistence.criteria.Predicate;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import feign.FeignException;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class ItemService {
    private final static Logger LOGGER = LoggerFactory.getLogger(ItemService.class);
    private final ItemRepository itemRepository;
    private final CloudinaryService cloudinaryService;
    private final ItemEventProducer itemEventProducer;
    private final AuctionClient auctionClient;
    private final MediumRepository mediumRepository;

    public ItemService(ItemRepository itemRepository, CloudinaryService cloudinaryService, ItemEventProducer itemEventProducer, AuctionClient auctionClient, MediumRepository mediumRepository) {
        this.itemRepository = itemRepository;
        this.cloudinaryService = cloudinaryService;
        this.itemEventProducer = itemEventProducer;
        this.auctionClient = auctionClient;
        this.mediumRepository = mediumRepository;
    }

    public Item addItem(String titleEn, String titleKa, String descriptionEn, String descriptionKa, String size, Long mediumId,
                        double price, MultipartFile imageFile, LocalDate paintedDate,
                        String artistEn, String artistKa, Long artistId, ItemStatusEnum itemStatus) {
        LOGGER.info("Adding item: {}", titleEn);
        Map<String, String> imageInfo = cloudinaryService.uploadImage(imageFile, artistEn);
        String publicId = imageInfo.get("public_id");
        String imageUrl = imageInfo.get("url");
        Medium medium = mediumRepository.findById(mediumId).orElseThrow();
        Item item = new Item(titleEn, titleKa, descriptionEn, descriptionKa, size, medium, price, imageUrl, paintedDate, artistEn, artistKa, itemStatus);
        item.setCloudinaryPublicId(publicId);
        item.setArtistId(artistId);
        return itemRepository.save(item);
    }

    @Transactional
    public void deleteItems(List<Long> itemIds) {
        LOGGER.info("Deleting items: {}", itemIds);

        // Enforce auction must be CLOSED (or missing) for each item
        for (Long itemId : itemIds) {
            try {
                AuctionStatus auctionStatus = auctionClient.getAuctionStatusByItemId(itemId);
                if (auctionStatus != null && auctionStatus != AuctionStatus.CLOSED) {
                    throw new AuctionNotClosedException(itemId, auctionStatus.name());
                }
            } catch (FeignException e) {
                if (e.status() == 404) {
                    LOGGER.info("No auction found for item {} (404). Proceeding with deletion.", itemId);
                } else {
                    throw e;
                }
            }
        }

        List<Item> items = itemRepository.findAllById(itemIds);

        // Delete associated CLOSED auctions synchronously (only if present and CLOSED)
        for (Long itemId : itemIds) {
            try {
                AuctionStatus auctionStatus = auctionClient.getAuctionStatusByItemId(itemId);
                if (auctionStatus == AuctionStatus.CLOSED) {
                    auctionClient.deleteAuctionByItemId(itemId);
                    LOGGER.info("Deleted auction for item: {}", itemId);
                }
            } catch (FeignException e) {
                if (e.status() == 404) {
                    LOGGER.info("No auction found for item {} (404). Skipping auction deletion.", itemId);
                } else {
                    throw e;
                }
            }
        }

        itemRepository.deleteAll(items);
        LOGGER.info("Deleted {} items from DB", items.size());

        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                deleteItemsFromCloudinary(items);
            }
        });
        for (Long itemId : itemIds) {
            itemEventProducer.sendItemDeletedEvent(new ItemDeletedEvent(itemId.toString()));
        }
    }

    @Transactional
    public void deleteItem(Long itemId) {
        Item item = itemRepository.findById(itemId)
                .orElseThrow(() -> new RuntimeException("Item not found"));

        // Enforce auction must be CLOSED (or missing)
        try {
            AuctionStatus auctionStatus = auctionClient.getAuctionStatusByItemId(itemId);
                if (auctionStatus != null && auctionStatus != AuctionStatus.CLOSED) {
                throw new AuctionNotClosedException(itemId, auctionStatus.name());
            }
        } catch (FeignException e) {
            if (e.status() == 404) {
                LOGGER.info("No auction found for item {} (404). Proceeding with deletion.", itemId);
            } else {
                throw e;
            }
        }

        // Delete associated CLOSED auction if exists
        try {
            AuctionStatus auctionStatus = auctionClient.getAuctionStatusByItemId(itemId);
            if (auctionStatus == AuctionStatus.CLOSED) {
                auctionClient.deleteAuctionByItemId(itemId);
                LOGGER.info("Deleted auction for item: {}", itemId);
            }
        } catch (FeignException e) {
            if (e.status() == 404) {
                LOGGER.info("No auction found for item {} (404). Skipping auction deletion.", itemId);
            } else {
                throw e;
            }
        }

        itemRepository.delete(item);
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                deleteItemFromCloudinary(item);
            }
        });

        itemEventProducer.sendItemDeletedEvent(new ItemDeletedEvent(itemId.toString()));
    }

    public Page<Item> getAllAvailableItems(Pageable pageable,
                                           String artist,
                                           String lang,
                                           String medium,
                                           Double minPrice,
                                           Double maxPrice) {
        LOGGER.info("Getting all available items with filters");

        return itemRepository.findAll((root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            predicates.add(cb.equal(root.get("itemStatus"), ItemStatusEnum.AVAILABLE));

            if (artist != null && !artist.isEmpty()) {
                if ("ka".equalsIgnoreCase(lang)) {
                    predicates.add(cb.equal(root.get("artistKa"), artist));
                } else {
                    predicates.add(cb.equal(root.get("artistEn"), artist));
                }
            }

            if (medium != null && !medium.isEmpty()) {
                predicates.add(cb.equal(root.get("medium").get("name"), medium));
            }
            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("price"), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("price"), maxPrice));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        }, pageable);
    }


    public List<String> getAllArtists(String lang) {
        if (lang.equals("ka")) {
            return itemRepository.findDistinctArtistsKa();
        } else {
            return itemRepository.findDistinctArtistsEn();
        }
    }

    public List<String> getAllMediums() {
        return mediumRepository.findAllActiveNames();
    }

    public Page<Item> getAllItems(Pageable pageable) {
        LOGGER.info("Getting all items");
        return itemRepository.findAll(pageable);
    }

    public Page<Item> getItemsByStatus(ItemStatusEnum status, Pageable pageable) {
        LOGGER.info("Getting items by status: {}", status);
        return itemRepository.findAll((root, query, cb) -> {
            return cb.equal(root.get("itemStatus"), status);
        }, pageable);
    }

    @Transactional
    public void editStatusByIdList(List<Long> itemIds, ItemStatusEnum status) {
        LOGGER.info("Updating item status");
        // Prevent moving away from FOR_AUCTION when auction is not CLOSED
        if (status != ItemStatusEnum.FOR_AUCTION) {
            for (Long itemId : itemIds) {
                ItemStatusEnum current = getItemStatus(itemId);
                if (current == ItemStatusEnum.FOR_AUCTION) {
                    try {
                        AuctionStatus auctionStatus = auctionClient.getAuctionStatusByItemId(itemId);
                        if (auctionStatus != null && auctionStatus != AuctionStatus.CLOSED) {
                            throw new com.ibsu.item_service.exception.AuctionNotClosedException(itemId, auctionStatus.name());
                        }
                    } catch (feign.FeignException e) {
                        if (e.status() != 404) {
                            throw e;
                        }
                    }
                }
            }
        }
        itemRepository.updateItemsStatusByIds(itemIds, status);
    }

    @Transactional
    public Item updateItemStatus(Long itemId, ItemStatusEnum status) {
        LOGGER.info("Updating item status for item: {} to {}", itemId, status);
        Item item = getItemById(itemId);
        // Prevent moving away from FOR_AUCTION when auction is not CLOSED
        if (item.getItemStatus() == ItemStatusEnum.FOR_AUCTION && status != ItemStatusEnum.FOR_AUCTION) {
            try {
                AuctionStatus auctionStatus = auctionClient.getAuctionStatusByItemId(itemId);
                if (auctionStatus != null && auctionStatus != AuctionStatus.CLOSED) {
                    throw new com.ibsu.item_service.exception.AuctionNotClosedException(itemId, auctionStatus.name());
                }
            } catch (feign.FeignException e) {
                if (e.status() != 404) {
                    throw e;
                }
            }
        }
        item.setItemStatus(status);
        return itemRepository.save(item);
    }

    public Item getItemById(Long id) {
        LOGGER.info("Getting item by id: {}", id);
        return itemRepository.findById(id).orElseThrow();
    }

    public Item updateItemById(Long id, Optional<String> titleEn, Optional<String> titleKa, Optional<String> descriptionEn, Optional<String> descriptionKa, Optional<Double> price,
                               Optional<String> artistEn, Optional<String> artistKa, Optional<String> size, Optional<Long> mediumId,
                               Optional<MultipartFile> imageFile, Optional<LocalDate> paintedDate, Optional<ItemStatusEnum> itemStatus) {
        LOGGER.info("Updating item: {}", id);
        Item item = getItemById(id);
        titleEn.ifPresent(item::setTitleEn);
        titleKa.ifPresent(item::setTitleKa);
        descriptionEn.ifPresent(item::setDescriptionEn);
        descriptionKa.ifPresent(item::setDescriptionKa);
        price.ifPresent(item::setPrice);
        artistEn.ifPresent(item::setArtistEn);
        artistKa.ifPresent(item::setArtistKa);
        size.ifPresent(item::setSize);
        if (mediumId.isPresent()) {
            Medium medium = mediumRepository.findById(mediumId.get()).orElseThrow();
            item.setMedium(medium);
        }
        if (imageFile.isPresent()) {
            Map<String, String> imageInfo = cloudinaryService.uploadImage(imageFile.get(), item.getArtistEn());
            item.setCloudinaryPublicId(imageInfo.get("public_id"));
            item.setImageUrl(imageInfo.get("url"));
        }
        paintedDate.ifPresent(item::setPaintedDate);
        if (itemStatus.isPresent()) {
            ItemStatusEnum newStatus = itemStatus.get();
            if (item.getItemStatus() == ItemStatusEnum.FOR_AUCTION && newStatus != ItemStatusEnum.FOR_AUCTION) {
                try {
                    AuctionStatus auctionStatus = auctionClient.getAuctionStatusByItemId(id);
                    if (auctionStatus != null && auctionStatus != AuctionStatus.CLOSED) {
                        throw new com.ibsu.item_service.exception.AuctionNotClosedException(id, auctionStatus.name());
                    }
                } catch (feign.FeignException e) {
                    if (e.status() != 404) {
                        throw e;
                    }
                }
            }
            item.setItemStatus(newStatus);
        }

        return itemRepository.save(item);
    }

    public List<Item> getItemsByIds(List<Long> itemIds) {
        LOGGER.info("Getting items by ids: {}", itemIds);
        return itemRepository.findAllById(itemIds);
    }

    public ItemStatusEnum getItemStatus(Long itemId) {
        return itemRepository.getItemStatusByItemId(itemId);
    }

    public Page<ImagePreview> getImagesByArtist(Pageable pageable, String artist) {
        LOGGER.info("Getting images by artist: {}", artist);

        return itemRepository.findImagesByArtistEnIgnoreCase(pageable, artist);
    }

    public Page<Item> getItemsByArtist(Pageable pageable, String artist, String lang) {
        LOGGER.info("Getting items by artist: {} with language: {}", artist, lang);

        return itemRepository.findAll((root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            predicates.add(cb.equal(root.get("itemStatus"), ItemStatusEnum.AVAILABLE));

            if ("ka".equalsIgnoreCase(lang)) {
                predicates.add(cb.equal(root.get("artistKa"), artist));
            } else {
                predicates.add(cb.equal(root.get("artistEn"), artist));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        }, pageable);
    }

    private void deleteItemFromCloudinary(Item item) {
        if (item.getCloudinaryPublicId() != null && !item.getCloudinaryPublicId().isEmpty()) {
            try {
                cloudinaryService.deleteImage(item.getCloudinaryPublicId());
                LOGGER.info("Successfully deleted image from Cloudinary: {}", item.getCloudinaryPublicId());
            } catch (Exception e) {
                LOGGER.error("Failed to delete image from Cloudinary: {}", item.getCloudinaryPublicId(), e);
            }
        }
    }

    private void deleteItemsFromCloudinary(List<Item> items) {
        for (Item item : items) {
            deleteItemFromCloudinary(item);
        }
    }

    @Transactional
    public void deleteByArtist(Long artistId) {
        LOGGER.info("Deleting items by artist: {}", artistId);
        List<Long> allByArtistId = itemRepository.findAllByArtistId(artistId).stream().map(Item::getItemId).toList();
        LOGGER.info("Found {} items", allByArtistId.size());
        deleteItems(allByArtistId);
    }
}
