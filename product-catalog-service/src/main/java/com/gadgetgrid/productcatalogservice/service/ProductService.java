package com.gadgetgrid.productcatalogservice.service;

import com.gadgetgrid.productcatalogservice.dto.ProductRequest;
import com.gadgetgrid.productcatalogservice.dto.ProductResponse;
import com.gadgetgrid.productcatalogservice.entity.Product;
import com.gadgetgrid.productcatalogservice.exception.ProductNotFoundException;
import com.gadgetgrid.productcatalogservice.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public ProductResponse createProduct(ProductRequest request) {
        Product product = toEntity(request);
        return toResponse(productRepository.save(product));
    }

    @Transactional(readOnly = true)
    public ProductResponse getProductById(Long id) {
        return toResponse(findProductById(id));
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getAllProducts() {
        return productRepository.findAll().stream()
                .map(ProductService::toResponse)
                .toList();
    }

    public ProductResponse updateProduct(Long id, ProductRequest request) {
        Product product = findProductById(id);
        product.setName(request.getName());
        product.setBrand(request.getBrand());
        product.setCategory(request.getCategory());
        product.setDescription(request.getDescription());
        product.setSpecs(request.getSpecs());
        product.setImageUrl(request.getImageUrl());
        product.setPrice(request.getPrice());
        product.setStockQuantity(request.getStockQuantity());
        return toResponse(productRepository.save(product));
    }

    public void deleteProduct(Long id) {
        Product product = findProductById(id);
        productRepository.delete(product);
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> searchProducts(
            String category,
            String brand,
            String keyword,
            BigDecimal minPrice,
            BigDecimal maxPrice
    ) {
        return productRepository.searchByFilters(
                        normalizeFilter(category),
                        normalizeFilter(brand),
                        normalizeFilter(keyword),
                        minPrice,
                        maxPrice
                ).stream()
                .map(ProductService::toResponse)
                .toList();
    }

    private Product findProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException(id));
    }

    private Product toEntity(ProductRequest request) {
        return Product.builder()
                .name(request.getName())
                .brand(request.getBrand())
                .category(request.getCategory())
                .description(request.getDescription())
                .specs(request.getSpecs())
                .imageUrl(request.getImageUrl())
                .price(request.getPrice())
                .stockQuantity(request.getStockQuantity())
                .build();
    }

    private static ProductResponse toResponse(Product product) {
        return ProductResponse.builder()
                .id(product.getId())
                .name(product.getName())
                .brand(product.getBrand())
                .category(product.getCategory())
                .description(product.getDescription())
                .specs(product.getSpecs())
                .imageUrl(product.getImageUrl())
                .price(product.getPrice())
                .stockQuantity(product.getStockQuantity())
                .createdAt(product.getCreatedAt())
                .updatedAt(product.getUpdatedAt())
                .build();
    }

    private String normalizeFilter(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
