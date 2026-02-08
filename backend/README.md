# BidGravel Backend

NestJS backend for the auction application.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your database credentials
```

3. Set up database:
```bash
npx prisma generate
npx prisma migrate dev
```

4. Create uploads directory:
```bash
mkdir -p uploads
```

5. Start development server:
```bash
npm run start:dev
```

## API Endpoints

### Auth
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user

### Users
- `GET /users/me` - Get current user profile (protected)

### Auctions
- `GET /auctions` - List all auctions (with optional filters)
- `GET /auctions/featured` - Get featured auctions
- `GET /auctions/ending-soon` - Get auctions ending soon
- `GET /auctions/:id` - Get auction details
- `POST /auctions` - Create new auction (protected)
- `GET /auctions/me/selling` - Get user's selling auctions (protected)
- `GET /auctions/me/bidding` - Get auctions user is bidding on (protected)
- `DELETE /auctions/:id` - Delete auction (protected, seller only)

### Bids
- `POST /bids/auction/:auctionId` - Place a bid (protected)
- `GET /bids/auction/:auctionId` - Get bids for an auction
- `GET /bids/me` - Get user's bids (protected)

## Database

Uses Prisma ORM with PostgreSQL. Run migrations with:
```bash
npx prisma migrate dev
```

View database in Prisma Studio:
```bash
npx prisma studio
```
