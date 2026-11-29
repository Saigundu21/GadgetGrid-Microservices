package com.gadgetgrid.paymentservice.controller;

import com.gadgetgrid.paymentservice.dto.PaymentRequest;
import com.gadgetgrid.paymentservice.dto.PaymentResponse;
import com.gadgetgrid.paymentservice.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping("/process")
    public ResponseEntity<PaymentResponse> processPayment(
            @RequestHeader("X-User-Id") String userId,
            @Valid @RequestBody PaymentRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(paymentService.processPayment(userId, request));
    }

    @GetMapping("/order/{orderId}")
    public PaymentResponse getByOrderId(
            @RequestHeader("X-User-Id") String userId,
            @PathVariable Long orderId
    ) {
        return paymentService.getByOrderId(userId, orderId);
    }

    @GetMapping
    public List<PaymentResponse> getByUser(@RequestHeader("X-User-Id") String userId) {
        return paymentService.getByUser(userId);
    }
}
