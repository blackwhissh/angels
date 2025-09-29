package com.ibsu.item_service.service;

import com.ibsu.common.dto.ImagePreview;
import com.ibsu.common.enums.ItemStatusEnum;
import com.ibsu.item_service.model.Item;
import com.ibsu.item_service.repository.ItemRepository;
import jakarta.persistence.criteria.Predicate;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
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

    public ItemService(ItemRepository itemRepository, CloudinaryService cloudinaryService) {
        this.itemRepository = itemRepository;
        this.cloudinaryService = cloudinaryService;
    }

    public Item addItem(String title, String description, String size, String medium,
                        double price, MultipartFile imageFile, LocalDate paintedDate, String artistEn, String artistKa) {
        LOGGER.info("Adding item: {}", title);
        Map<String, String> imageInfo = cloudinaryService.uploadImage(imageFile, artistEn);
        String publicId = imageInfo.get("public_id");
        String imageUrl = imageInfo.get("url");
        Item item = new Item(title, description, size, medium, price, imageUrl, paintedDate, artistEn, artistKa);
        item.setCloudinaryPublicId(publicId);
        return itemRepository.save(item);
    }

    @Transactional
    public void deleteItems(List<Long> itemIds) {
        LOGGER.info("Deleting items: {}", itemIds);

        List<Item> items = itemRepository.findAllById(itemIds);

        itemRepository.deleteAll(items);
        LOGGER.info("Deleted {} items from DB", items.size());

        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                for (Item item : items) {
                    String publicId = item.getCloudinaryPublicId();
                    if (publicId != null && !publicId.isBlank()) {
                        try {
                            cloudinaryService.deleteImage(publicId);
                            LOGGER.info("Deleted Cloudinary image: {}", publicId);
                        } catch (Exception e) {
                            LOGGER.error("Failed to delete Cloudinary image for item {}: {}", item.getItemId(), e.getMessage());
                        }
                    }
                }
            }
        });
    }

    public void deleteItem(Long itemId) {
        Item item = itemRepository.findById(itemId)
                .orElseThrow(() -> new RuntimeException("Item not found"));

        if (item.getCloudinaryPublicId() != null) {
            cloudinaryService.deleteImage(item.getCloudinaryPublicId());
        }

        itemRepository.delete(item);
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
                predicates.add(cb.equal(root.get("medium"), medium));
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
        return itemRepository.findDistinctMediums();
    }

    public Page<Item> getAllItems(Pageable pageable) {
        LOGGER.info("Getting all items");
        return itemRepository.findAll(pageable);
    }

    @Transactional
    public void editStatusByIdList(List<Long> itemIds, ItemStatusEnum status) {
        LOGGER.info("Updating item status");
        itemRepository.updateItemsStatusByIds(itemIds, status);
    }

    public Item getItemById(Long id) {
        LOGGER.info("Getting item by id: {}", id);
        return itemRepository.findById(id).orElseThrow();
    }

    public Item updateItemById(Long id, Optional<String> title, Optional<String> description, Optional<Double> price,
                               Optional<String> artistEn, Optional<String> artistKa, Optional<String> size, Optional<String> medium,
                               Optional<MultipartFile> imageFile, Optional<LocalDate> paintedDate) {
        LOGGER.info("Updating item: {}", id);
        Item item = getItemById(id);
        title.ifPresent(item::setTitle);
        description.ifPresent(item::setDescription);
        price.ifPresent(item::setPrice);
        artistEn.ifPresent(item::setArtistEn);
        artistKa.ifPresent(item::setArtistKa);
        size.ifPresent(item::setSize);
        medium.ifPresent(item::setMedium);
        if (imageFile.isPresent()) {
            Map<String, String> imageInfo = cloudinaryService.uploadImage(imageFile.get(), item.getArtistEn());
            item.setCloudinaryPublicId(imageInfo.get("public_id"));
            item.setImageUrl(imageInfo.get("url"));
        }
        paintedDate.ifPresent(item::setPaintedDate);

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
}
