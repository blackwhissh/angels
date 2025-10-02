# Auction Service Implementation

## Overview
This document describes the implementation of a fully functional auction service with favorites functionality for the Angels Museum application.

## Features Implemented

### Backend Features
1. **Auction Management**
   - Complete auction CRUD operations
   - Real-time bidding with WebSocket support
   - Auction status management (SCHEDULED, ACTIVE, ENDED, CLOSED)
   - Bid validation and increment enforcement
   - Optimistic locking for concurrent bid handling
   - Redis caching for performance

2. **Favorites System**
   - Add/remove auctions from favorites
   - Toggle favorite status
   - Get user's favorite auctions with pagination
   - Favorite count tracking

3. **Security & Validation**
   - JWT authentication for protected endpoints
   - Public access to auction browsing
   - Proper authorization for bidding and favorites
   - Input validation and error handling

### Frontend Features
1. **Auction List Page** (`/auctions`)
   - Paginated auction listing
   - Advanced filtering (artist, medium, price range, status)
   - Real-time status updates
   - Favorite toggle functionality
   - Responsive design

2. **Auction Details Page** (`/auctions/:id`)
   - Detailed auction information
   - Real-time bidding interface
   - Live bid updates via WebSocket
   - Countdown timer for active auctions
   - Bid history display
   - Favorite toggle

3. **Favorites Page** (`/auctions/favorites`)
   - User's favorite auctions
   - Quick access to favorited items
   - Remove from favorites functionality
   - Protected route (login required)

## API Endpoints

### Public Endpoints
- `GET /api/auctions/get-all` - Get all auctions with filtering
- `GET /api/auctions/get/{id}` - Get auction details
- `GET /api/auctions/{id}/bids` - Get auction bid history

### Authenticated Endpoints
- `POST /api/auctions/{id}/bid` - Place a bid
- `POST /api/auctions/{id}/favorite` - Add to favorites
- `DELETE /api/auctions/{id}/favorite` - Remove from favorites
- `POST /api/auctions/{id}/favorite/toggle` - Toggle favorite status
- `GET /api/auctions/{id}/favorite/status` - Check favorite status
- `GET /api/auctions/favorites` - Get user's favorite auctions

### Admin Endpoints
- `POST /api/auctions` - Create new auction
- `POST /api/auctions/{id}/close` - Manually close auction

## Database Schema

### Auction Table
```sql
CREATE TABLE auction (
    auction_id BIGSERIAL PRIMARY KEY,
    item_id BIGINT NOT NULL,
    artist_ka VARCHAR(255),
    artist_en VARCHAR(255),
    title VARCHAR(255),
    description TEXT,
    image_url VARCHAR(255),
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    start_price BIGINT NOT NULL,
    reserve_price BIGINT,
    bid_increment BIGINT NOT NULL,
    auction_status VARCHAR(20) NOT NULL,
    current_max_bid_price BIGINT,
    current_max_bid_user_id BIGINT,
    winner_user_id BIGINT,
    final_price BIGINT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    version BIGINT DEFAULT 0
);
```

### Bid Table
```sql
CREATE TABLE bid (
    bid_id BIGSERIAL PRIMARY KEY,
    auction_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    bid_amount INTEGER NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```

### Auction Favorite Table
```sql
CREATE TABLE auction_favorite (
    id BIGSERIAL PRIMARY KEY,
    auction_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE(auction_id, user_id)
);
```

## Setup Instructions

### Backend Setup
1. **Database Setup**
   ```bash
   # Create PostgreSQL database
   createdb auction_db
   
   # Update application.yml with your database credentials
   ```

2. **Redis Setup**
   ```bash
   # Install and start Redis
   redis-server
   ```

3. **Run Auction Service**
   ```bash
   cd auction-service
   ./mvnw spring-boot:run
   ```

### Frontend Setup
1. **Install Dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Environment Variables**
   ```bash
   # Create .env file
   REACT_APP_API_URL=http://localhost:8080
   ```

3. **Run Frontend**
   ```bash
   npm start
   ```

## Configuration

### Application Properties
```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/auction_db
    username: postgres
    password: your_password
  
  data:
    redis:
      host: localhost
      port: 6379
  
  kafka:
    bootstrap-servers: localhost:9092
```

### WebSocket Configuration
The application uses WebSocket for real-time bid updates:
- Endpoint: `/ws`
- Topic: `/topic/auctions/{auctionId}`

## Usage Examples

### Creating an Auction (Admin)
```bash
curl -X POST http://localhost:8080/api/auctions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {admin_token}" \
  -d '{
    "itemId": 1,
    "title": "Beautiful Painting",
    "startTime": "2024-01-01T10:00:00",
    "endTime": "2024-01-07T18:00:00",
    "startPrice": 1000,
    "bidIncrement": 100
  }'
```

### Placing a Bid
```bash
curl -X POST "http://localhost:8080/api/auctions/1/bid?bidAmount=1500" \
  -H "Authorization: Bearer {user_token}"
```

### Adding to Favorites
```bash
curl -X POST http://localhost:8080/api/auctions/1/favorite \
  -H "Authorization: Bearer {user_token}"
```

## Best Practices Implemented

1. **Concurrency Handling**
   - Distributed locking with Redisson
   - Optimistic locking with JPA @Version
   - Thread-safe bid processing

2. **Performance Optimization**
   - Redis caching for auction data
   - Pagination for large datasets
   - Efficient database queries

3. **Error Handling**
   - Custom exceptions for business logic
   - Proper HTTP status codes
   - User-friendly error messages

4. **Security**
   - JWT authentication
   - Role-based access control
   - Input validation

5. **Real-time Updates**
   - WebSocket integration
   - Live bid notifications
   - Automatic UI updates

## Testing

### Manual Testing Checklist
- [ ] Browse auctions without login
- [ ] Login and place bids
- [ ] Add/remove favorites
- [ ] Real-time bid updates
- [ ] Auction status changes
- [ ] Pagination and filtering
- [ ] Mobile responsiveness

### API Testing with Postman
Import the provided Postman collection for comprehensive API testing.

## Monitoring and Maintenance

### Health Checks
- `/actuator/health` - Application health
- `/actuator/prometheus` - Metrics endpoint

### Logging
- Structured logging with SLF4J
- Auction events tracking
- Error monitoring

## Future Enhancements

1. **Email Notifications**
   - Bid confirmations
   - Auction ending alerts
   - Winner notifications

2. **Advanced Features**
   - Auto-bidding (proxy bidding)
   - Auction extensions
   - Reserve price handling

3. **Analytics**
   - Bidding patterns
   - Popular items
   - Revenue tracking

## Troubleshooting

### Common Issues
1. **WebSocket Connection Failed**
   - Check CORS configuration
   - Verify WebSocket endpoint

2. **Bid Placement Fails**
   - Check authentication token
   - Verify bid amount and increment

3. **Favorites Not Loading**
   - Ensure user is authenticated
   - Check API permissions

## Support
For issues or questions, please contact the development team or create an issue in the project repository.

