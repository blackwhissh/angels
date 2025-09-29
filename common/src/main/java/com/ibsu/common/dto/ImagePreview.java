package com.ibsu.common.dto;

public class ImagePreview {
    private Long itemId;
    private String imageUrl;

    public ImagePreview(Long itemId, String imageUrl) {
        this.itemId = itemId;
        this.imageUrl = imageUrl;
    }

    public Long getItemId() {
        return itemId;
    }

    public void setItemId(Long itemId) {
        this.itemId = itemId;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }
}
