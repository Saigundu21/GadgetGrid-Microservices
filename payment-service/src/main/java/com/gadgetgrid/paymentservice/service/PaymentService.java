package com.gadgetgrid.paymentservice.service;

import com.gadgetgrid.paymentservice.client.OrderClient;
import com.gadgetgrid.paymentservice.dto.OrderResponse;
import com.gadgetgrid.paymentservice.dto.PaymentRequest;
import com.gadgetgrid.paymentservice.dto.PaymentResponse;
import com.gadgetgrid.paymentservice.entity.OrderStatus;
import com.gadgetgrid.paymentservice.entity.Payment;
import com.gadgetgrid.paymentservice.entity.PaymentStatus;
import com.gadgetgrid.paymentservice.exception.InvalidOrderStateException;
import com.gadgetgrid.paymentservice.exception.PaymentNotFoundException;
import com.gadgetgrid.paymentservice.repository.PaymentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderClient orderClient;

    public PaymentService(PaymentRepository paymentRepository, OrderClient orderClient) {
        this.paymentRepository = paymentRepository;
        this.orderClient = orderClient;
    }

    @Transactional
    public PaymentResponse processPayment(String userId, PaymentRequest request) {
        OrderResponse order = orderClient.getOrder(userId, request.getOrderId());
        if (order.getStatus() != OrderStatus.PENDING) {
            throw new InvalidOrderStateException("Order " + request.getOrderId() + " is not pending");
        }

        Payment payment = Payment.builder()
                .orderId(order.getId())
                .userId(userId)
                .amount(order.getTotalAmount())
                .paymentMethod(request.getPaymentMethod())
                .status(PaymentStatus.SUCCESS)
                .transactionId(UUID.randomUUID().toString())
                .build();
        Payment savedPayment = paymentRepository.save(payment);
        orderClient.updateOrderStatus(userId, order.getId(), OrderStatus.PAID);
        return toResponse(savedPayment);
    }

    @Transactional(readOnly = true)
    public PaymentResponse getByOrderId(String userId, Long orderId) {
        Payment payment = paymentRepository.findByOrderId(orderId)
                .filter(result -> result.getUserId().equals(userId))
                .orElseThrow(() -> new PaymentNotFoundException("Payment for order " + orderId + " was not found"));
        return toResponse(payment);
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> getByUser(String userId) {
        return paymentRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(PaymentService::toResponse)
                .toList();
    }

    private static PaymentResponse toResponse(Payment payment) {
        return PaymentResponse.builder()
                .id(payment.getId())
                .orderId(payment.getOrderId())
                .userId(payment.getUserId())
                .amount(payment.getAmount())
                .paymentMethod(payment.getPaymentMethod())
                .status(payment.getStatus())
                .transactionId(payment.getTransactionId())
                .createdAt(payment.getCreatedAt())
                .build();
    }
}
