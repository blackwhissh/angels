package com.ibsu.common.dto;

import java.util.List;

public class CartResponseDTO {
    private List<LocaleItemSnapshotDTO> items;
    private double totalPrice;

    public CartResponseDTO(List<LocaleItemSnapshotDTO> items, double totalPrice) {
        this.items = items;
        this.totalPrice = totalPrice;
    }
    
    public CartResponseDTO() {
    }

    public List<LocaleItemSnapshotDTO> getItems() {
        return items;
    }

    public void setItems(List<LocaleItemSnapshotDTO> items) {
        this.items = items;
    }

    public double getTotalPrice() {
        return totalPrice;
    }

    public void setTotalPrice(double totalPrice) {
        this.totalPrice = totalPrice;
    }
}
