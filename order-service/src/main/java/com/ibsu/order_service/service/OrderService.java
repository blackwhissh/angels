package com.ibsu.order_service.service;

import com.ibsu.common.dto.CartResponseDTO;
import com.ibsu.common.dto.LocaleItemSnapshotDTO;
import com.ibsu.common.enums.DeliveryTypeEnum;
import com.ibsu.common.enums.OrderStatusEnum;
import com.ibsu.common.event.ItemsReservedEvent;
import com.ibsu.common.event.OrderCanceledEvent;
import com.ibsu.common.event.OrderConfirmedEvent;
import com.ibsu.common.exceptions.ItemAlreadyExistsInOrderException;
import com.ibsu.common.exceptions.OrderItemsNotFoundException;
import com.ibsu.common.exceptions.OrderNotFoundException;
import com.ibsu.common.exceptions.OrderStatusNotPendingException;
import com.ibsu.order_service.client.AuthClient;
import com.ibsu.order_service.client.CartClient;
import com.ibsu.order_service.dto.OrderHistoryDTO;
import com.ibsu.order_service.dto.OrderResponseDTO;
import com.ibsu.order_service.exception.EmailNotVerifiedException;
import com.ibsu.order_service.model.Order;
import com.ibsu.order_service.model.OrderItem;
import com.ibsu.order_service.repository.OrderItemRepository;
import com.ibsu.order_service.repository.OrderRepository;
import jakarta.transaction.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;

@Service
public class OrderService {
    private static final Logger LOGGER = LoggerFactory.getLogger(OrderService.class);

    private final OrderRepository orderRepository;
    private final CartClient cartClient;
    private final AuthClient authClient;
    private final KafkaTemplate<String, OrderResponseDTO> orderCheckoutKafkaTemplate;
    private final KafkaTemplate<String, ItemsReservedEvent> itemsReservedKafkaTemplate;
    private final KafkaTemplate<String, OrderCanceledEvent> orderCancelledKafkaTemplate;
    private final KafkaTemplate<String, OrderConfirmedEvent> orderConfirmedKafkaTemplate;
    private final OrderItemRepository orderItemRepository;

    private static final String CHECKOUT_NOTIFICATION_TOPIC = "order.checkout";
    private static final String ORDER_CONFIRMED_NOTIFICATION_TOPIC = "order.confirmed";
    private static final String ORDER_APPROVED_TOPIC = "order.approved";
    private static final String ITEM_RESERVED_TOPIC = "items.reserved";
    private static final String ORDER_CANCELED_TOPIC = "order.cancelled";


    public OrderService(OrderRepository orderRepository, CartClient cartClient, AuthClient authClient,
                        KafkaTemplate<String, OrderResponseDTO> orderCheckoutKafkaTemplate,
                        KafkaTemplate<String, ItemsReservedEvent> itemsReservedKafkaTemplate,
                        KafkaTemplate<String, OrderCanceledEvent> orderCancelledKafkaTemplate,
                        KafkaTemplate<String, OrderConfirmedEvent> orderConfirmedKafkaTemplate,
                        OrderItemRepository orderItemRepository) {
        this.orderRepository = orderRepository;
        this.cartClient = cartClient;
        this.authClient = authClient;
        this.orderCheckoutKafkaTemplate = orderCheckoutKafkaTemplate;

        this.itemsReservedKafkaTemplate = itemsReservedKafkaTemplate;
        this.orderCancelledKafkaTemplate = orderCancelledKafkaTemplate;
        this.orderConfirmedKafkaTemplate = orderConfirmedKafkaTemplate;
        this.orderItemRepository = orderItemRepository;
    }

    public void checkEmailVerification(Long userId) {
        LOGGER.info("Checking email verification status for userId: {}", userId);
        Boolean emailVerified = authClient.isEmailVerified(userId);
        if (emailVerified == null || !emailVerified) {
            LOGGER.warn("Email verification check failed for userId: {}", userId);
            throw new EmailNotVerifiedException();
        }
        LOGGER.info("Email verification check passed for userId: {}", userId);
    }

    @Transactional
    public OrderResponseDTO checkout(Long userId, DeliveryTypeEnum deliveryType) {
        LOGGER.info("Checking out order by userId: {}", userId);
        CartResponseDTO cart = cartClient.getCart();

        if (cart.getItems() == null || cart.getItems().isEmpty()) {
            throw new IllegalArgumentException("Cart is empty");
        }

        List<OrderItem> orderItems = new ArrayList<>();
        for (LocaleItemSnapshotDTO cartItem : cart.getItems()) {
            OrderItem orderItem = new OrderItem();
            orderItem.setItemId(cartItem.getItemId());
            orderItem.setItemNameEn(cartItem.getTitleEn());
            orderItem.setItemNameKa(cartItem.getTitleKa());
            orderItem.setItemImage(cartItem.getImageUrl());
            orderItem.setPriceSnapshot(cartItem.getPriceSnapshot());
            orderItem.setArtistNameEn(cartItem.getArtistEn());
            orderItem.setArtistNameKa(cartItem.getArtistKa());
            orderItems.add(orderItem);
        }
        List<Long> cartItemIds = new ArrayList<>();
        for (LocaleItemSnapshotDTO cartItem : cart.getItems()) {
            cartItemIds.add(cartItem.getItemId());
        }
        for (Long id : cartItemIds) {
            if (orderItemRepository.existsByItemId(id)) {
                LOGGER.info("Order already exists for itemId: {}", id);
                throw new ItemAlreadyExistsInOrderException("Item " + id  + " already exists in another order");
            }
        }
        double totalPrice = cart.getTotalPrice();
        switch (deliveryType) {
            case OUT:
                totalPrice += 10;
                break;
            case TBILISI:
                totalPrice += 5;
                break;
            case ONSITE:
            default:
                // No additional cost for onsite delivery
                break;
        }
        Order order = new Order();
        order.setUserId(userId);
        order.setTotalPrice(totalPrice);
        order.setCreatedAt(Instant.now());
        order.setItems(orderItems);
        order.setOrderStatus(OrderStatusEnum.PENDING);
        order.setDeliveryType(deliveryType);
        for (OrderItem item : orderItems) {
            item.setOrder(order);
        }

        Order savedOrder = orderRepository.save(order);

        cartClient.clearCart();

        List<LocaleItemSnapshotDTO> itemDTOs = new ArrayList<>();
        List<Long> itemIds = new ArrayList<>();
        for (OrderItem item : savedOrder.getItems()) {
            LocaleItemSnapshotDTO itemDTO = new LocaleItemSnapshotDTO(
                item.getItemId(),
                item.getItemNameEn(),
                item.getItemNameKa(),
                null, // OrderItem doesn't have description
                null,
                item.getArtistNameEn(),
                item.getArtistNameKa(),
                item.getItemImage(),
                item.getPriceSnapshot()
            );
            itemDTOs.add(itemDTO);
            itemIds.add(item.getItemId());
        }

        OrderResponseDTO response = new OrderResponseDTO();
        response.setOrderId(savedOrder.getId());
        response.setUserId(savedOrder.getUserId());
        response.setTotalPrice(savedOrder.getTotalPrice());
        response.setCreatedAt(savedOrder.getCreatedAt());
        response.setItems(itemDTOs);
        response.setDeliveryType(deliveryType);

        orderCheckoutKafkaTemplate.send(CHECKOUT_NOTIFICATION_TOPIC, response);

        ItemsReservedEvent event = new ItemsReservedEvent(
                itemIds
        );

        itemsReservedKafkaTemplate.send(ITEM_RESERVED_TOPIC, event);
        return response;
    }

    public Page<OrderHistoryDTO> getUserOrderHistory(Long userId, Pageable pageable) {
        LOGGER.info("Retrieving user order history for userId: {}", userId);
        Page<Order> ordersPage = orderRepository.findAllByUserId(userId, pageable);
        return ordersPage.map(order -> {
            OrderItem firstItem = order.getItems().isEmpty() ? null : order.getItems().get(0);
            return new OrderHistoryDTO(
                    order.getId(),
                    userId,
                    order.getTotalPrice(),
                    order.getCreatedAt(),
                    firstItem != null ? firstItem.getItemImage() : null,
                    order.getOrderStatus(),
                    order.getDeliveryType()
            );
        });
    }

    public OrderResponseDTO getOrderDetails(Long userId, Long id) {
        LOGGER.info("Retrieving order details for userId: {}", userId);
        Order order = orderRepository.findById(id).orElseThrow(() -> new OrderNotFoundException("Order not found: " + id));
        List<LocaleItemSnapshotDTO> orderItems = orderItemRepository.findByOrderIdAndOrder_UserId(id, userId);
        if (orderItems == null || orderItems.isEmpty()) {
            throw new  OrderItemsNotFoundException("Order items not found!");
        }
        
        return new OrderResponseDTO(
                order.getId(), userId, order.getTotalPrice(),
                order.getCreatedAt(), orderItems, order.getOrderStatus(), order.getDeliveryType()
        );
    }

    public void deleteOrderByCurrentUser(Long userId, Long id) {
        LOGGER.info("Deleting order for by current user: {}", userId);
        OrderResponseDTO orderResponseDTO = getOrderDetails(userId, id);
        if (orderResponseDTO != null) {
            if (orderResponseDTO.getOrderStatus() != OrderStatusEnum.PENDING) {
                throw new OrderStatusNotPendingException("Only pending orders can be canceled");
            }
            orderRepository.deleteById(id);
            orderCancelledKafkaTemplate.send(ORDER_CANCELED_TOPIC,
                    new OrderCanceledEvent(getItemIds(orderResponseDTO.getItems()), orderResponseDTO.getOrderId()));
        } else {
            throw new OrderNotFoundException("Order not found: " + id);
        }
    }

    public void deleteOrder(Long userId, Long id) {
        LOGGER.info("Deleting order for userId: {}", userId);
        OrderResponseDTO orderResponseDTO = getOrderDetails(userId, id);
        if (orderResponseDTO != null) {
            orderRepository.deleteById(id);
            orderCancelledKafkaTemplate.send(ORDER_CANCELED_TOPIC,
                    new OrderCanceledEvent(getItemIds(orderResponseDTO.getItems()), orderResponseDTO.getOrderId()));
        } else {
            throw new OrderNotFoundException("Order not found: " + id);
        }
    }

    @Scheduled(fixedRate = 1, timeUnit = TimeUnit.HOURS)
    @Transactional
    public void deleteExpiredOrders() {
        LOGGER.info("Deleting expired orders");
        Instant expirationTime = Instant.now().minus(Duration.ofMinutes(24));
        List<Order> expiredOrders = orderRepository.findByCreatedAtBeforeAndOrderStatus(
                expirationTime, OrderStatusEnum.PENDING
        );
        LOGGER.info("Expired orders: {}", expiredOrders.size());
        for (Order order : expiredOrders) {
            orderRepository.delete(order);
            orderCancelledKafkaTemplate.send(ORDER_CANCELED_TOPIC,
                    new OrderCanceledEvent(getItemIdsFromOrder(order), order.getId()));
        }
    }

//    public void confirmOrder(Long userId, Long id) {
//        OrderResponseDTO orderResponseDTO = getOrderDetails(userId, id);
//        if (orderResponseDTO != null) {
//            orderConfirmedKafkaTemplate.send(ORDER_CONFIRMED_NOTIFICATION_TOPIC,
//                    new OrderConfirmedEvent(id, userId, getItemIds(orderResponseDTO.getItems())));
//        } else {
//            throw new OrderNotFoundException("Order not found: " + id);
//        }
//    }

    @Transactional
    public void approveOrder(Long userId, Long id) {
        LOGGER.info("Approving order: {} for userId: {}", id, userId);
        OrderResponseDTO orderResponseDTO = getOrderDetails(userId, id);
        if (orderResponseDTO != null) {
            orderRepository.updateOrderStatus(OrderStatusEnum.ACCEPTED, orderResponseDTO.getOrderId());
            orderConfirmedKafkaTemplate.send(ORDER_APPROVED_TOPIC, new OrderConfirmedEvent(id, userId, getItemIds(orderResponseDTO.getItems())));
        } else {
            throw new OrderNotFoundException("Order not found: " + id);
        }
    }

    private List<Long> getItemIds(List<LocaleItemSnapshotDTO> orderItems) {
        List<Long> itemIds = new ArrayList<>();
        for (LocaleItemSnapshotDTO orderItem : orderItems) {
            itemIds.add(orderItem.getItemId());
        }
        return itemIds;
    }

    private List<Long> getItemIdsFromOrder(Order order) {
        List<Long> itemIds = new ArrayList<>();
        for (OrderItem item : order.getItems()) {
            itemIds.add(item.getItemId());
        }
        return itemIds;
    }

    public Page<OrderHistoryDTO> getAllOrders(Pageable pageable) {
        LOGGER.info("Retrieving all orders for admin");
        Page<Order> ordersPage = orderRepository.findAll(pageable);
        return ordersPage.map(order -> {
            OrderItem firstItem = order.getItems().isEmpty() ? null : order.getItems().get(0);
            return new OrderHistoryDTO(
                    order.getId(),
                    order.getUserId(),
                    order.getTotalPrice(),
                    order.getCreatedAt(),
                    firstItem != null ? firstItem.getItemImage() : null,
                    order.getOrderStatus(),
                    order.getDeliveryType()
            );
        });
    }

    public OrderResponseDTO getOrderDetailsByAdmin(Long orderId) {
        LOGGER.info("Retrieving order details for admin, orderId: {}", orderId);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new OrderNotFoundException("Order not found: " + orderId));
        
        List<LocaleItemSnapshotDTO> orderItems = orderItemRepository.findByOrderId(orderId);
        if (orderItems == null || orderItems.isEmpty()) {
            throw new OrderItemsNotFoundException("Order items not found!");
        }
        
        return new OrderResponseDTO(
                order.getId(), 
                order.getUserId(), 
                order.getTotalPrice(),
                order.getCreatedAt(), 
                orderItems, 
                order.getOrderStatus(), 
                order.getDeliveryType()
        );
    }
}

