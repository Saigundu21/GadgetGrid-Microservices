package com.gadgetgrid.orderservice.service;

import com.gadgetgrid.orderservice.dto.OrderItemResponse;
import com.gadgetgrid.orderservice.dto.OrderResponse;
import com.gadgetgrid.orderservice.entity.CartItem;
import com.gadgetgrid.orderservice.entity.Order;
import com.gadgetgrid.orderservice.entity.OrderItem;
import com.gadgetgrid.orderservice.entity.OrderStatus;
import com.gadgetgrid.orderservice.exception.CartEmptyException;
import com.gadgetgrid.orderservice.exception.OrderNotFoundException;
import com.gadgetgrid.orderservice.repository.CartItemRepository;
import com.gadgetgrid.orderservice.repository.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class OrderService {

    private final CartItemRepository cartItemRepository;
    private final OrderRepository orderRepository;

    public OrderService(CartItemRepository cartItemRepository, OrderRepository orderRepository) {
        this.cartItemRepository = cartItemRepository;
        this.orderRepository = orderRepository;
    }

    @Transactional
    public OrderResponse placeOrder(String userId) {
        List<CartItem> cartItems = cartItemRepository.findAllByUserId(userId);
        if (cartItems.isEmpty()) {
            throw new CartEmptyException("Cannot place an order with an empty cart");
        }

        Order order = Order.builder()
                .userId(userId)
                .status(OrderStatus.PENDING)
                .totalAmount(cartItems.stream()
                        .map(item -> item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                        .reduce(BigDecimal.ZERO, BigDecimal::add))
                .build();
        for (CartItem cartItem : cartItems) {
            order.getItems().add(OrderItem.builder()
                    .productId(cartItem.getProductId())
                    .productName(cartItem.getProductName())
                    .quantity(cartItem.getQuantity())
                    .price(cartItem.getPrice())
                    .order(order)
                    .build());
        }

        Order savedOrder = orderRepository.save(order);
        cartItemRepository.deleteAllByUserId(userId);
        return toResponse(savedOrder);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getByUser(String userId) {
        return orderRepository.findAllByUserId(userId).stream()
                .map(OrderService::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getAll() {
        return orderRepository.findAll().stream()
                .map(OrderService::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse getById(Long orderId, String userId, String userRole) {
        return toResponse(findOrder(orderId, userId, userRole));
    }

    @Transactional
    public OrderResponse updateStatus(Long orderId, String userId, String userRole, OrderStatus status) {
        Order order = findOrder(orderId, userId, userRole);
        order.setStatus(status);
        return toResponse(orderRepository.save(order));
    }

    private Order findOrder(Long orderId, String userId, String userRole) {
        if ("ADMIN".equalsIgnoreCase(userRole)) {
            return orderRepository.findById(orderId)
                    .orElseThrow(() -> new OrderNotFoundException("Order " + orderId + " was not found"));
        }
        return orderRepository.findByIdAndUserId(orderId, userId)
                .orElseThrow(() -> new OrderNotFoundException("Order " + orderId + " was not found"));
    }

    private static OrderResponse toResponse(Order order) {
        return OrderResponse.builder()
                .id(order.getId())
                .userId(order.getUserId())
                .totalAmount(order.getTotalAmount())
                .status(order.getStatus())
                .createdAt(order.getCreatedAt())
                .items(order.getItems().stream().map(item -> OrderItemResponse.builder()
                        .id(item.getId())
                        .productId(item.getProductId())
                        .productName(item.getProductName())
                        .quantity(item.getQuantity())
                        .price(item.getPrice())
                        .build()).toList())
                .build();
    }
}
