package com.gadgetgrid.paymentservice.client;

import com.gadgetgrid.paymentservice.dto.OrderResponse;
import com.gadgetgrid.paymentservice.entity.OrderStatus;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;

@FeignClient(name = "order-service")
public interface OrderClient {

    @GetMapping("/api/orders/{orderId}")
    OrderResponse getOrder(
            @RequestHeader("X-User-Id") String userId,
            @PathVariable("orderId") Long orderId
    );

    @PatchMapping("/api/orders/{orderId}/status")
    OrderResponse updateOrderStatus(
            @RequestHeader("X-User-Id") String userId,
            @PathVariable("orderId") Long orderId,
            @RequestBody OrderStatus status
    );
}
