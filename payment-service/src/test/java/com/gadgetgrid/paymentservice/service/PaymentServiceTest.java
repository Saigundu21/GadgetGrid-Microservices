package com.gadgetgrid.paymentservice.service;

import com.gadgetgrid.paymentservice.client.OrderClient;
import com.gadgetgrid.paymentservice.dto.OrderResponse;
import com.gadgetgrid.paymentservice.dto.PaymentRequest;
import com.gadgetgrid.paymentservice.entity.OrderStatus;
import com.gadgetgrid.paymentservice.entity.Payment;
import com.gadgetgrid.paymentservice.entity.PaymentStatus;
import com.gadgetgrid.paymentservice.exception.InvalidOrderStateException;
import com.gadgetgrid.paymentservice.exception.PaymentNotFoundException;
import com.gadgetgrid.paymentservice.repository.PaymentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PaymentServiceTest {

    private static final String USER_ID = "user@example.com";

    @Mock
    private PaymentRepository paymentRepository;

    @Mock
    private OrderClient orderClient;

    private PaymentService paymentService;

    @BeforeEach
    void setUp() {
        paymentService = new PaymentService(paymentRepository, orderClient);
    }

    @Test
    void processPaymentSavesPaymentAndMarksOrderPaid() {
        OrderResponse order = OrderResponse.builder()
                .id(12L)
                .userId(USER_ID)
                .totalAmount(new BigDecimal("49.99"))
                .status(OrderStatus.PENDING)
                .build();
        PaymentRequest request = new PaymentRequest();
        request.setOrderId(12L);
        request.setPaymentMethod("CARD");
        when(orderClient.getOrder(USER_ID, 12L)).thenReturn(order);
        when(paymentRepository.save(any(Payment.class))).thenAnswer(invocation -> invocation.getArgument(0));

        var response = paymentService.processPayment(USER_ID, request);

        assertEquals(12L, response.getOrderId());
        assertEquals(new BigDecimal("49.99"), response.getAmount());
        assertEquals(PaymentStatus.SUCCESS, response.getStatus());
        assertNotNull(response.getTransactionId());
        verify(orderClient).updateOrderStatus(USER_ID, 12L, OrderStatus.PAID);
    }

    @Test
    void processPaymentRejectsOrdersThatAreNotPending() {
        OrderResponse order = OrderResponse.builder()
                .id(12L)
                .status(OrderStatus.PAID)
                .build();
        PaymentRequest request = new PaymentRequest();
        request.setOrderId(12L);
        request.setPaymentMethod("CARD");
        when(orderClient.getOrder(USER_ID, 12L)).thenReturn(order);

        assertThrows(InvalidOrderStateException.class, () -> paymentService.processPayment(USER_ID, request));
        verifyNoInteractions(paymentRepository);
    }

    @Test
    void getByOrderIdOnlyReturnsPaymentsOwnedByUser() {
        Payment payment = Payment.builder().orderId(12L).userId(USER_ID).build();
        when(paymentRepository.findByOrderId(12L)).thenReturn(Optional.of(payment));

        assertEquals(12L, paymentService.getByOrderId(USER_ID, 12L).getOrderId());
        assertThrows(PaymentNotFoundException.class, () -> paymentService.getByOrderId("other@example.com", 12L));
    }

    @Test
    void getByUserReturnsPaymentsInRepositoryOrder() {
        when(paymentRepository.findByUserIdOrderByCreatedAtDesc(USER_ID)).thenReturn(List.of(
                Payment.builder().orderId(12L).userId(USER_ID).build()
        ));

        assertEquals(1, paymentService.getByUser(USER_ID).size());
        verify(paymentRepository).findByUserIdOrderByCreatedAtDesc(USER_ID);
    }
}
