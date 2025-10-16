package com.ibsu.cart_service.controller;

import com.ibsu.common.dto.CartResponseDTO;
import com.ibsu.cart_service.model.CartItem;
import com.ibsu.cart_service.service.CartItemService;
import jakarta.validation.constraints.Positive;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/cart")
public class CartItemController {

    private final CartItemService cartItemService;

    public CartItemController(CartItemService cartItemService) {
        this.cartItemService = cartItemService;
    }

    @GetMapping
    @PreAuthorize("hasRole('ROLE_USER')")
    public CartResponseDTO getCart() {
        Long userIdFromContext = Long.valueOf(SecurityContextHolder.getContext().getAuthentication().getPrincipal().toString());
        return cartItemService.getCartByUserId(userIdFromContext);
    }


    @PostMapping("/add")
    @PreAuthorize("hasRole('ROLE_USER')")
    public CartItem addToCart(@RequestBody Map<String, Object> payload) {
        Long userId = Long.valueOf(SecurityContextHolder.getContext().getAuthentication().getPrincipal().toString());
        Long itemId = Long.valueOf(payload.get("itemId").toString());

        return cartItemService.addToCart(userId, itemId);
    }

    @DeleteMapping("/remove")
    @PreAuthorize("hasRole('ROLE_USER')")
    public void removeFromCart(@RequestParam @Positive(message = "Item ID must be positive") Long itemId) {
        Long userIdFromContext = Long.valueOf(SecurityContextHolder.getContext().getAuthentication().getPrincipal().toString());
        cartItemService.removeFromCart(userIdFromContext, itemId);
    }

    @DeleteMapping
    @PreAuthorize("hasRole('ROLE_USER')")
    public ResponseEntity<Void> clearCart() {
        Long userIdFromContext = Long.valueOf(SecurityContextHolder.getContext().getAuthentication().getPrincipal().toString());
        cartItemService.clearCart(userIdFromContext);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/exists")
    @PreAuthorize("hasRole('ROLE_USER') or hasRole('ROLE_ADMIN')")
    public boolean isItemInCart(@RequestParam @Positive(message = "Item ID must be positive") Long itemId) {
        String userIdString = SecurityContextHolder.getContext().getAuthentication().getPrincipal().toString();
        if (userIdString.equals("anonymousUser")) {
            return false;
        }
        Long userId = Long.valueOf(userIdString);
        return cartItemService.existsByUserIdAndItemId(userId, itemId);
    }
}

