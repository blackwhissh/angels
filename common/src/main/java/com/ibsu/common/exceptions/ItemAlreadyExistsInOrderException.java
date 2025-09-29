package com.ibsu.common.exceptions;

public class ItemAlreadyExistsInOrderException extends RuntimeException {
    public ItemAlreadyExistsInOrderException(String message) {
        super(message);
    }
}
