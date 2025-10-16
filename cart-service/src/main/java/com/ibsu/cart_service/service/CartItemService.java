package com.ibsu.cart_service.service;

import com.ibsu.cart_service.client.ItemClient;
import com.ibsu.common.dto.LocaleItemSnapshotDTO;
import com.ibsu.common.dto.CartResponseDTO;
import com.ibsu.common.dto.ItemPreviewDTO;
import com.ibsu.cart_service.model.CartItem;
import com.ibsu.cart_service.repository.CartItemRepository;
import com.ibsu.common.enums.ItemStatusEnum;
import jakarta.transaction.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CartItemService {
    private static final Logger LOGGER = LoggerFactory.getLogger(CartItemService.class);
    private final CachedItemService cachedItemService;
    private final CartItemRepository cartItemRepository;
    private final ItemClient itemClient;

    public CartItemService(CachedItemService cachedItemService, CartItemRepository cartItemRepository, ItemClient itemClient) {
        this.cachedItemService = cachedItemService;
        this.cartItemRepository = cartItemRepository;
        this.itemClient = itemClient;
    }

    public CartResponseDTO getCartByUserId(Long userId) {
        LOGGER.info("Retrieving cart by userId: {}", userId);
        List<CartItem> cartItems = cartItemRepository.findByUserId(userId);

        System.out.println(cartItems);
        List<LocaleItemSnapshotDTO> itemDTOs = cartItems.stream()
                .map(this::mapToDTO)
                .toList();

        double total = itemDTOs.stream()
                .mapToDouble(LocaleItemSnapshotDTO::getPriceSnapshot)
                .sum();

        System.out.println(itemDTOs);
        return new CartResponseDTO(itemDTOs, total);
    }

    public CartItem addToCart(Long userId, Long itemId) {
        LOGGER.info("Adding item to cart: {}", userId);
        ItemPreviewDTO itemById = itemClient.getItemById(itemId);
        if (cartItemRepository.existsByUserIdAndItemId(userId, itemId)) {
            throw new IllegalArgumentException("Item already in current user's cart");
        }
        if (!itemClient.getItemStatus(itemId).equals(ItemStatusEnum.AVAILABLE)) {
            throw new IllegalArgumentException("Item is not available");
        }
        CartItem newItem = new CartItem(itemId, userId, itemById.getPrice());
        return cartItemRepository.save(newItem);
    }

    @Transactional
    public void removeFromCart(Long userId, Long itemId) {
        LOGGER.info("Removing item from cart: {}", userId);
        cartItemRepository.deleteByUserIdAndItemId(userId, itemId);
    }

    @Transactional
    public void clearCart(Long userId) {
        LOGGER.info("Clearing cart: {}", userId);
        cartItemRepository.deleteByUserId(userId);
    }

    public boolean existsByUserIdAndItemId(Long userId, Long itemId) {
        LOGGER.info("Checking existence of user: {} and item: {}", userId, itemId);
        return cartItemRepository.existsByUserIdAndItemId(userId, itemId);
    }

    private LocaleItemSnapshotDTO mapToDTO(CartItem item) {
        ItemPreviewDTO itemDTO = cachedItemService.getItemById(item.getItemId());

        return new LocaleItemSnapshotDTO(
                item.getItemId(),
                itemDTO.getTitleEn(),
                itemDTO.getTitleKa(),
                itemDTO.getDescriptionEn(),
                itemDTO.getDescriptionKa(),
                itemDTO.getArtistEn(),
                itemDTO.getArtistKa(),
                itemDTO.getImageUrl(),
                item.getPriceSnapshot()
        );
    }


}
