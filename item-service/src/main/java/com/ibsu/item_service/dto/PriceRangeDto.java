package com.ibsu.item_service.dto;

import java.math.BigDecimal;

public class PriceRangeDto {
    BigDecimal minPrice;
    BigDecimal maxPrice;
    public PriceRangeDto(BigDecimal bigDecimal, BigDecimal bigDecimal1) {
        this.minPrice = bigDecimal;
        this.maxPrice = bigDecimal1;
    }
}
