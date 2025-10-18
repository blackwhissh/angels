package com.ibsu.order_service.repository;

import com.ibsu.common.dto.LocaleItemSnapshotDTO;
import com.ibsu.order_service.model.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    @Query("SELECT new com.ibsu.common.dto.LocaleItemSnapshotDTO(oi.itemId, oi.itemNameEn, oi.itemNameKa, null, null, " +
            "oi.artistNameEn, oi.artistNameKa, oi.itemImage, oi.priceSnapshot) " +
            "FROM OrderItem oi WHERE oi.order.id = :orderId AND oi.order.userId = :userId")
    List<LocaleItemSnapshotDTO> findByOrderIdAndOrder_UserId(Long orderId, Long userId);

    @Query("SELECT new com.ibsu.common.dto.LocaleItemSnapshotDTO(oi.itemId, oi.itemNameEn, oi.itemNameKa, null, null, " +
            "oi.artistNameEn, oi.artistNameKa, oi.itemImage, oi.priceSnapshot) " +
            "FROM OrderItem oi WHERE oi.order.id = :orderId")
    List<LocaleItemSnapshotDTO> findByOrderId(Long orderId);

    boolean existsByItemId(Long id);
}
