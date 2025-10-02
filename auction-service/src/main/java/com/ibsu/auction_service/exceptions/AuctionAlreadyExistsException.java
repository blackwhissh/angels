package com.ibsu.auction_service.exceptions;

public class AuctionAlreadyExistsException extends RuntimeException {
  public AuctionAlreadyExistsException(String message) {
    super(message);
  }
}
