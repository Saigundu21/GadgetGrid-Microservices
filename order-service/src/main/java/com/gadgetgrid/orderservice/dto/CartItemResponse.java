package com.gadgetgrid.orderservice.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class CartItemResponse {

    private Long id;
    private String userId;
    private Long productId;
    private String productName;
    private int quantity;
    private BigDecimal price;
}
