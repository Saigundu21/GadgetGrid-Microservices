package com.gadgetgrid.orderservice.service;

import com.gadgetgrid.orderservice.entity.CartItem;
import com.gadgetgrid.orderservice.entity.Order;
import com.gadgetgrid.orderservice.entity.OrderStatus;
import com.gadgetgrid.orderservice.exception.CartEmptyException;
import com.gadgetgrid.orderservice.repository.CartItemRepository;
import com.gadgetgrid.orderservice.repository.OrderRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private CartItemRepository cartItemRepository;

    @Mock
    private OrderRepository orderRepository;

    private OrderService orderService;

    @BeforeEach
    void setUp() {
        orderService = new OrderService(cartItemRepository, orderRepository);
    }

    @Test
    void placeOrderSavesItemsTotalsAndClearsCart() {
        CartItem item = CartItem.builder()
                .id(1L).userId("user@example.com").productId(7L)
                .productName("Keyboard").quantity(2).price(new BigDecimal("19.99")).build();
        when(cartItemRepository.findAllByUserId("user@example.com")).thenReturn(List.of(item));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        var response = orderService.placeOrder("user@example.com");

        assertEquals(new BigDecimal("39.98"), response.getTotalAmount());
        assertEquals(OrderStatus.PENDING, response.getStatus());
        assertEquals(1, response.getItems().size());
        assertEquals(7L, response.getItems().getFirst().getProductId());
        verify(cartItemRepository).deleteAllByUserId("user@example.com");
    }

    @Test
    void placeOrderRejectsAnEmptyCart() {
        when(cartItemRepository.findAllByUserId("user@example.com")).thenReturn(List.of());

        assertThrows(CartEmptyException.class, () -> orderService.placeOrder("user@example.com"));
    }

    @Test
    void updateStatusOnlyFindsOrdersBelongingToTheUser() {
        Order order = Order.builder()
                .id(5L).userId("user@example.com").totalAmount(new BigDecimal("39.98"))
                .status(OrderStatus.PENDING).items(List.of()).build();
        when(orderRepository.findByIdAndUserId(5L, "user@example.com")).thenReturn(Optional.of(order));
        when(orderRepository.save(order)).thenReturn(order);

        var response = orderService.updateStatus(5L, "user@example.com", null, OrderStatus.PAID);

        assertEquals(OrderStatus.PAID, response.getStatus());
    }

    @Test
    void adminCanReadAndUpdateOrdersAcrossUsers() {
        Order order = Order.builder()
                .id(5L).userId("other@example.com").totalAmount(new BigDecimal("39.98"))
                .status(OrderStatus.PENDING).items(List.of()).build();
        when(orderRepository.findById(5L)).thenReturn(Optional.of(order));
        when(orderRepository.save(order)).thenReturn(order);

        var updated = orderService.updateStatus(5L, null, "ADMIN", OrderStatus.PAID);
        var viewed = orderService.getById(5L, null, "ADMIN");

        assertEquals(OrderStatus.PAID, updated.getStatus());
        assertEquals("other@example.com", viewed.getUserId());
    }
}
