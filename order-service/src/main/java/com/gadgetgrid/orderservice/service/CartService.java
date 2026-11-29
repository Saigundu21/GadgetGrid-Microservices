package com.gadgetgrid.orderservice.service;

import com.gadgetgrid.orderservice.client.ProductClient;
import com.gadgetgrid.orderservice.dto.CartItemResponse;
import com.gadgetgrid.orderservice.dto.CartRequest;
import com.gadgetgrid.orderservice.dto.ProductResponse;
import com.gadgetgrid.orderservice.entity.CartItem;
import com.gadgetgrid.orderservice.repository.CartItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CartService {

    private final CartItemRepository cartItemRepository;
    private final ProductClient productClient;

    public CartService(CartItemRepository cartItemRepository, ProductClient productClient) {
        this.cartItemRepository = cartItemRepository;
        this.productClient = productClient;
    }

    @Transactional
    public CartItemResponse addItem(String userId, CartRequest request) {
        ProductResponse product = productClient.getProductById(request.getProductId());
        CartItem item = cartItemRepository.findByUserIdAndProductId(userId, request.getProductId())
                .orElseGet(() -> CartItem.builder()
                        .userId(userId)
                        .productId(product.getId())
                        .productName(product.getName())
                        .price(product.getPrice())
                        .quantity(0)
                        .build());
        item.setProductName(product.getName());
        item.setPrice(product.getPrice());
        item.setQuantity(item.getQuantity() + request.getQuantity());
        return toResponse(cartItemRepository.save(item));
    }

    @Transactional(readOnly = true)
    public List<CartItemResponse> getCart(String userId) {
        return cartItemRepository.findAllByUserId(userId).stream()
                .map(CartService::toResponse)
                .toList();
    }

    @Transactional
    public void removeItem(String userId, Long productId) {
        cartItemRepository.deleteByUserIdAndProductId(userId, productId);
    }

    @Transactional
    public void clearCart(String userId) {
        cartItemRepository.deleteAllByUserId(userId);
    }

    private static CartItemResponse toResponse(CartItem item) {
        return CartItemResponse.builder()
                .id(item.getId())
                .userId(item.getUserId())
                .productId(item.getProductId())
                .productName(item.getProductName())
                .quantity(item.getQuantity())
                .price(item.getPrice())
                .build();
    }
}
