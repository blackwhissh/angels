package com.ibsu.common.event;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonProperty;

public class ItemDeletedEvent {
    private String itemId;

    @JsonCreator
    public ItemDeletedEvent(@JsonProperty("itemId") String itemId) {
        this.itemId = itemId;
    }

    // Default constructor for Jackson
    public ItemDeletedEvent() {
    }

    public String getItemId() {
        return itemId;
    }

    public void setItemId(String itemId) {
        this.itemId = itemId;
    }
}
