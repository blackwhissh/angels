package com.ibsu.common.exceptions;

public class CouldNotAcquireLockException extends RuntimeException {
    public CouldNotAcquireLockException(String message) {
        super(message);
    }
}
