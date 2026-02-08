# Assumptions & Implementation Notes

This document outlines key assumptions and implementation decisions made during development.

## Database & Backend

1. **Database**: 
   - **Default (Local Testing)**: Uses SQLite - no setup required, database stored in `dev.db` file
   - **Production**: Can switch to PostgreSQL by updating `schema.prisma` and `DATABASE_URL` in `.env`
   - Connection string should be set in `DATABASE_URL` environment variable

2. **Image Storage**: 
   - Currently stores images locally in `./uploads` directory
   - Images are served statically at `/uploads/` endpoint
   - Storage logic is abstracted in `FileUploadService` - can be swapped for cloud storage (S3, Cloudinary) without changing auction logic
   - Maximum 5 images per auction, 5MB per image

3. **Auction End Time**: 
   - Calculated from `start_time + duration_hours` on creation
   - Status is computed server-side based on `end_time` vs current server time
   - No client-side time is trusted for auction status

4. **Bidding Race Conditions**: 
   - Handled using Prisma transactions
   - Auction status and current price are checked and updated atomically
   - Database constraints prevent invalid bids

5. **Authentication**: 
   - JWT tokens stored in localStorage on frontend
   - Tokens expire after 7 days (configurable via `JWT_EXPIRES_IN`)
   - Password hashing uses bcrypt with 10 rounds

## Frontend

1. **API Base URL**: 
   - Defaults to `http://localhost:3000`
   - Can be configured via `VITE_API_URL` environment variable

2. **Real-time Updates**: 
   - Uses polling instead of WebSockets (as per requirements)
   - Auction detail page polls every 5 seconds
   - My Auctions page polls every 10 seconds

3. **Image URLs**: 
   - Assumes backend serves images at `http://localhost:3000/uploads/`
   - In production, this should be configured to match actual backend URL

4. **Form Validation**: 
   - Client-side validation for UX
   - Server-side validation is authoritative (via class-validator DTOs)

## Business Logic

1. **Auction Status**: 
   - Only computed server-side
   - Status updates happen on-demand (when fetching auctions)
   - No background workers or cron jobs

2. **Bid Validation**: 
   - Seller cannot bid on own auction
   - Bid must be >= current_price + min_increment
   - No bids allowed after auction end time
   - Bids cannot be edited or deleted once placed

3. **Auction Deletion**: 
   - Only allowed if no bids have been placed
   - Only seller can delete their own auctions

4. **Categories**: 
   - Free-form text (no taxonomy)
   - Users can enter any category name

## Missing Features (Out of Scope)

- Payment processing
- Shipping/fulfillment
- Escrow services
- Admin dashboard
- Email notifications
- User messaging
- Background job processing
- Advanced search/filtering
- Image optimization/resizing
- User avatars
- Auction watchers/favorites

## Environment Variables

### Backend (.env)
```
# SQLite (default - no setup needed)
DATABASE_URL="file:./dev.db"

# OR PostgreSQL (production)
# DATABASE_URL="postgresql://user:password@localhost:5432/bid_gravel?schema=public"

JWT_SECRET="your-secret-key-change-in-production"
JWT_EXPIRES_IN="7d"
PORT=3000
UPLOAD_DEST="./uploads"
FRONTEND_URL="http://localhost:5173"
```

### Frontend (.env)
```
VITE_API_URL="http://localhost:3000"
```

## Setup Instructions

1. **Backend**:
   ```bash
   cd backend
   npm install
   # Set up PostgreSQL and update DATABASE_URL
   npx prisma migrate dev
   npm run start:dev
   ```

2. **Frontend**:
   ```bash
   npm install
   npm run dev
   ```

3. **Create uploads directory**:
   ```bash
   mkdir -p backend/uploads
   ```
