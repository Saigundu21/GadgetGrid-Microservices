package com.gadgetgrid.productcatalogservice.service;

import com.gadgetgrid.productcatalogservice.dto.ProductRequest;
import com.gadgetgrid.productcatalogservice.dto.ProductResponse;
import com.gadgetgrid.productcatalogservice.entity.Product;
import com.gadgetgrid.productcatalogservice.exception.ProductNotFoundException;
import com.gadgetgrid.productcatalogservice.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private ProductService productService;

    @Test
    void createProductSavesAndReturnsProduct() {
        ProductRequest request = request();
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> {
            Product product = invocation.getArgument(0);
            product.setId(1L);
            return product;
        });

        ProductResponse response = productService.createProduct(request);

        assertEquals(1L, response.getId());
        assertEquals("Phone", response.getName());
        assertEquals("https://images.example.com/phone.jpg", response.getImageUrl());
        assertEquals(new BigDecimal("499.99"), response.getPrice());
        ArgumentCaptor<Product> savedProduct = ArgumentCaptor.forClass(Product.class);
        verify(productRepository).save(savedProduct.capture());
        assertEquals("https://images.example.com/phone.jpg", savedProduct.getValue().getImageUrl());
    }

    @Test
    void createProductAcceptsMissingImageUrl() {
        ProductRequest request = request();
        request.setImageUrl(null);
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> {
            Product product = invocation.getArgument(0);
            product.setId(1L);
            return product;
        });

        ProductResponse response = productService.createProduct(request);

        assertNull(response.getImageUrl());
    }

    @Test
    void getProductByIdReturnsProductWhenFound() {
        Product product = product();
        when(productRepository.findById(1L)).thenReturn(Optional.of(product));

        ProductResponse response = productService.getProductById(1L);

        assertEquals(1L, response.getId());
        assertEquals("Phone", response.getName());
        assertEquals("https://images.example.com/phone.jpg", response.getImageUrl());
    }

    @Test
    void getProductByIdThrowsWhenNotFound() {
        when(productRepository.findById(1L)).thenReturn(Optional.empty());

        assertThrows(ProductNotFoundException.class, () -> productService.getProductById(1L));
    }

    @Test
    void updateProductUpdatesAndReturnsProduct() {
        Product existing = product();
        ProductRequest request = request();
        request.setName("Updated Phone");
        request.setImageUrl("https://images.example.com/updated-phone.jpg");
        when(productRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(productRepository.save(existing)).thenReturn(existing);

        ProductResponse response = productService.updateProduct(1L, request);

        assertEquals("Updated Phone", response.getName());
        assertEquals("https://images.example.com/updated-phone.jpg", response.getImageUrl());
        assertEquals("https://images.example.com/updated-phone.jpg", existing.getImageUrl());
        verify(productRepository).save(existing);
    }

    @Test
    void updateProductClearsImageWhenRequestOmitsIt() {
        Product existing = product();
        ProductRequest request = request();
        request.setImageUrl(null);
        when(productRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(productRepository.save(existing)).thenReturn(existing);

        ProductResponse response = productService.updateProduct(1L, request);

        assertNull(response.getImageUrl());
        verify(productRepository).save(existing);
    }

    @Test
    void deleteProductDeletesWhenFound() {
        Product existing = product();
        when(productRepository.findById(1L)).thenReturn(Optional.of(existing));

        productService.deleteProduct(1L);

        verify(productRepository).delete(existing);
    }

    @Test
    void deleteProductThrowsWhenNotFound() {
        when(productRepository.findById(1L)).thenReturn(Optional.empty());

        assertThrows(ProductNotFoundException.class, () -> productService.deleteProduct(1L));
    }

    private ProductRequest request() {
        ProductRequest request = new ProductRequest();
        request.setName("Phone");
        request.setBrand("GadgetGrid");
        request.setCategory("Electronics");
        request.setDescription("A smartphone");
        request.setSpecs("128 GB");
        request.setImageUrl("https://images.example.com/phone.jpg");
        request.setPrice(new BigDecimal("499.99"));
        request.setStockQuantity(10);
        return request;
    }

    private Product product() {
        return Product.builder()
                .id(1L)
                .name("Phone")
                .brand("GadgetGrid")
                .category("Electronics")
                .description("A smartphone")
                .specs("128 GB")
                .imageUrl("https://images.example.com/phone.jpg")
                .price(new BigDecimal("499.99"))
                .stockQuantity(10)
                .build();
    }
}
