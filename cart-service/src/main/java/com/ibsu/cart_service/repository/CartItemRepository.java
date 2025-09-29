package com.ibsu.cart_service.repository;

import com.ibsu.cart_service.model.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    List<CartItem> findByUserId(Long userId);
    void deleteByUserIdAndItemId(Long userId, Long itemId);

    void deleteByItemId(long itemId);

    void deleteByUserId(long userId);

    boolean existsByUserIdAndItemId(Long userId, Long itemId);

    @Modifying
    @Query("DELETE FROM CartItem c WHERE c.itemId IN :ids")
    void deleteByItemIdIn(@Param("ids") List<Long> ids);
}
