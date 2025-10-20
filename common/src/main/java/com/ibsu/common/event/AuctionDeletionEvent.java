package com.ibsu.common.event;

import java.time.LocalDateTime;

public class AuctionDeletionEvent {
    private String itemId;
    private LocalDateTime timestamp;
    private String reason;

    public AuctionDeletionEvent() {}

    public AuctionDeletionEvent(String itemId, String reason) {
        this.itemId = itemId;
        this.reason = reason;
        this.timestamp = LocalDateTime.now();
    }

    public String getItemId() {
        return itemId;
    }

    public void setItemId(String itemId) {
        this.itemId = itemId;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    @Override
    public String toString() {
        return "AuctionDeletionEvent{" +
                "itemId='" + itemId + '\'' +
                ", timestamp=" + timestamp +
                ", reason='" + reason + '\'' +
                '}';
    }
}
