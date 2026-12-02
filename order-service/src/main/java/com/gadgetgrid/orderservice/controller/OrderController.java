package com.gadgetgrid.orderservice.controller;

import com.gadgetgrid.orderservice.dto.OrderResponse;
import com.gadgetgrid.orderservice.entity.OrderStatus;
import com.gadgetgrid.orderservice.service.OrderService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping("/place")
    public ResponseEntity<OrderResponse> placeOrder(@RequestHeader("X-User-Id") String userId) {
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.placeOrder(userId));
    }

    @GetMapping
    public List<OrderResponse> getOrders(@RequestHeader("X-User-Id") String userId) {
        return orderService.getByUser(userId);
    }

    @GetMapping("/admin/all")
    public ResponseEntity<List<OrderResponse>> getAllOrders(
            @RequestHeader(value = "X-User-Role", required = false) String userRole
    ) {
        if (!"ADMIN".equalsIgnoreCase(userRole)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        return ResponseEntity.ok(orderService.getAll());
    }

    @GetMapping("/{orderId}")
    public OrderResponse getOrder(
            @RequestHeader(value = "X-User-Id", required = false) String userId,
            @RequestHeader(value = "X-User-Role", required = false) String userRole,
            @PathVariable Long orderId
    ) {
        return orderService.getById(orderId, userId, userRole);
    }

    @PatchMapping("/{orderId}/status")
    public OrderResponse updateStatus(
            @RequestHeader(value = "X-User-Id", required = false) String userId,
            @RequestHeader(value = "X-User-Role", required = false) String userRole,
            @PathVariable Long orderId,
            @RequestBody OrderStatus status
    ) {
        return orderService.updateStatus(orderId, userId, userRole, status);
    }
}
