# BidGravel - Auction Web Application

A minimal, production-ready auction web application MVP built with React, NestJS, and PostgreSQL.

## Features

- User registration and authentication (JWT)
- Create auctions with images (1-5 images per auction)
- Browse and search auctions
- Place bids with validation
- Automatic auction ending based on server time
- Real-time bid updates via polling
- My Auctions page (selling and bidding)

## Tech Stack

### Frontend
- React (Vite)
- TypeScript
- Tailwind CSS
- React Router
- Fetch API

### Backend
- NestJS
- TypeScript
- PostgreSQL
- Prisma ORM
- JWT Authentication
- Multer for file uploads

## Getting Started

### Prerequisites
- Node.js (v18+)
- npm or yarn
- (Optional) PostgreSQL database - SQLite works for local testing!

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
# .env is already configured for SQLite (no setup needed!)
# Or edit .env for PostgreSQL if preferred
```

4. Set up database:
```bash
npx prisma generate
npx prisma migrate dev --name init
```

**Note**: Default uses SQLite (file-based, no server needed). See [QUICK_START.md](./QUICK_START.md) for details.

5. Create uploads directory:
```bash
mkdir -p uploads
```

6. Start development server:
```bash
npm run start:dev
```

Backend will run on `http://localhost:3000`

### Frontend Setup

1. Install dependencies:
```bash
npm install
```

2. (Optional) Set environment variables:
```bash
# Create .env file
VITE_API_URL=http://localhost:3000
```

3. Start development server:
```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

## Project Structure

```
bid-gravel/
├── backend/           # NestJS backend
│   ├── src/
│   │   ├── auth/     # Authentication module
│   │   ├── auctions/ # Auction CRUD
│   │   ├── bids/     # Bidding logic
│   │   ├── users/    # User management
│   │   └── prisma/   # Prisma service
│   └── prisma/       # Prisma schema
├── src/              # React frontend
│   ├── components/  # Reusable components
│   ├── contexts/     # React contexts (Auth)
│   ├── lib/          # API client
│   └── pages/        # Page components
└── ASSUMPTIONS.md    # Implementation assumptions
```

## API Endpoints

### Auth
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user

### Auctions
- `GET /auctions` - List auctions (filters: status, category, search)
- `GET /auctions/featured` - Featured auctions
- `GET /auctions/ending-soon` - Ending soon auctions
- `GET /auctions/:id` - Auction details
- `POST /auctions` - Create auction (protected)
- `GET /auctions/me/selling` - User's selling auctions (protected)
- `GET /auctions/me/bidding` - User's bidding auctions (protected)

### Bids
- `POST /bids/auction/:auctionId` - Place bid (protected)
- `GET /bids/auction/:auctionId` - Get auction bids

## Key Features

### Bidding Rules
- Only authenticated users can bid
- Seller cannot bid on own auction
- Bid must be >= current_price + min_increment
- No bids after auction end time
- Race conditions handled with database transactions

### Auction Status
- Status computed server-side based on end_time
- Automatic status updates when fetching auctions
- No client-side time is trusted

### Image Uploads
- Local storage (abstracted for easy cloud migration)
- Maximum 5 images per auction
- 5MB per image limit
- Served statically at `/uploads/`

## Notes

- See `ASSUMPTIONS.md` for implementation details and assumptions
- Payments, shipping, and notifications are out of scope
- Uses polling instead of WebSockets for real-time updates
- No background workers or cron jobs

## License

MIT
