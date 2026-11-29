package com.gadgetgrid.orderservice.service;

import com.gadgetgrid.orderservice.client.ProductClient;
import com.gadgetgrid.orderservice.dto.CartRequest;
import com.gadgetgrid.orderservice.dto.ProductResponse;
import com.gadgetgrid.orderservice.entity.CartItem;
import com.gadgetgrid.orderservice.repository.CartItemRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CartServiceTest {

    @Mock
    private CartItemRepository cartItemRepository;

    @Mock
    private ProductClient productClient;

    private CartService cartService;

    @BeforeEach
    void setUp() {
        cartService = new CartService(cartItemRepository, productClient);
    }

    @Test
    void addItemUsesCatalogDataAndAddsQuantityToExistingItem() {
        ProductResponse product = new ProductResponse();
        product.setId(7L);
        product.setName("Keyboard");
        product.setPrice(new BigDecimal("19.99"));
        CartItem existing = CartItem.builder()
                .id(3L).userId("user@example.com").productId(7L)
                .productName("Old name").price(BigDecimal.ONE).quantity(2).build();
        CartRequest request = new CartRequest();
        request.setProductId(7L);
        request.setQuantity(3);

        when(productClient.getProductById(7L)).thenReturn(product);
        when(cartItemRepository.findByUserIdAndProductId("user@example.com", 7L))
                .thenReturn(Optional.of(existing));
        when(cartItemRepository.save(any(CartItem.class))).thenAnswer(invocation -> invocation.getArgument(0));

        var response = cartService.addItem("user@example.com", request);

        assertEquals(5, response.getQuantity());
        assertEquals("Keyboard", response.getProductName());
        assertEquals(new BigDecimal("19.99"), response.getPrice());
        verify(cartItemRepository).save(existing);
    }

    @Test
    void getCartMapsItemsAndClearRemovesAllForUser() {
        CartItem item = CartItem.builder()
                .id(1L).userId("user@example.com").productId(7L)
                .productName("Keyboard").quantity(1).price(new BigDecimal("19.99")).build();
        when(cartItemRepository.findAllByUserId("user@example.com")).thenReturn(List.of(item));

        var response = cartService.getCart("user@example.com");

        assertEquals(1, response.size());
        assertEquals(7L, response.getFirst().getProductId());
        cartService.clearCart("user@example.com");
        verify(cartItemRepository).deleteAllByUserId("user@example.com");
    }
}
