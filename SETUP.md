# Step-by-Step Setup Guide

Follow these steps to get BidGravel fully running on your machine.

## 🚀 Quick Start (SQLite - Recommended for Testing)

**Want to test immediately without database setup?** See [QUICK_START.md](./QUICK_START.md) for a 5-minute setup using SQLite!

---

## Full Setup (PostgreSQL - Production Ready)

## Prerequisites Check

Before starting, ensure you have:
- ✅ Node.js (v18 or higher) - Check with: `node --version`
- ✅ npm (comes with Node.js) - Check with: `npm --version`
- ✅ PostgreSQL installed and running - Check with: `psql --version`

If PostgreSQL is not installed:
- **macOS**: `brew install postgresql@14` then `brew services start postgresql@14`
- **Linux**: `sudo apt-get install postgresql postgresql-contrib`
- **Windows**: Download from https://www.postgresql.org/download/

---

## Step 1: Set Up PostgreSQL Database

### 1.1 Create Database

Open terminal and run:

```bash
# Connect to PostgreSQL (may require password)
psql postgres

# Or if you have a specific user:
psql -U your_username postgres
```

Once connected, run these SQL commands:

```sql
-- Create database
CREATE DATABASE bid_gravel;

-- Create a user (optional, you can use your existing user)
CREATE USER bid_user WITH PASSWORD 'your_password';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE bid_gravel TO bid_user;

-- Exit psql
\q
```

**Note**: Remember your database name, username, and password - you'll need them in Step 2.

---

## Step 2: Configure Backend

### 2.1 Navigate to Backend Directory

```bash
cd /Users/immanuelphillips/Downloads/projects/bid-gravel/backend
```

### 2.2 Install Backend Dependencies

```bash
npm install
```

This will install all NestJS dependencies. Wait for it to complete (may take 1-2 minutes).

### 2.3 Create Environment File

```bash
cp .env.example .env
```

### 2.4 Edit Environment File

**Option A: Use SQLite (Easiest - No PostgreSQL needed!)**

The `.env` file is already configured for SQLite. No changes needed!

**Option B: Use PostgreSQL (Production)**

Open `backend/.env` in your editor and update:

```env
# Change from SQLite to PostgreSQL:
DATABASE_URL="postgresql://bid_user:your_password@localhost:5432/bid_gravel?schema=public"
JWT_SECRET="change-this-to-a-random-secret-key-in-production"
JWT_EXPIRES_IN="7d"
PORT=3000
UPLOAD_DEST="./uploads"
FRONTEND_URL="http://localhost:5173"
```

**Also update `backend/prisma/schema.prisma`** - change:
```prisma
datasource db {
  provider = "postgresql"  // Change from "sqlite"
  url      = env("DATABASE_URL")
}
```

**Important**: 
- Replace `bid_user` and `your_password` with your actual PostgreSQL credentials
- Replace `change-this-to-a-random-secret-key-in-production` with a random string (e.g., use `openssl rand -base64 32`)

### 2.5 Generate Prisma Client

```bash
npx prisma generate
```

This creates the Prisma Client based on your schema.

### 2.6 Run Database Migrations

```bash
npx prisma migrate dev --name init
```

This will:
- Create all database tables (users, auctions, bids)
- Set up relationships and indexes
- Create a migration history

**If you see an error**: Make sure PostgreSQL is running and your DATABASE_URL is correct.

### 2.7 Create Uploads Directory

```bash
mkdir -p uploads
```

This directory will store uploaded auction images.

---

## Step 3: Start Backend Server

### 3.1 Start Development Server

```bash
npm run start:dev
```

You should see:
```
Application is running on: http://localhost:3000
```

**Keep this terminal window open** - the server needs to keep running.

### 3.2 Verify Backend is Running

Open a new terminal window and test:

```bash
curl http://localhost:3000/auctions
```

You should see `[]` (empty array) - this means the API is working!

---

## Step 4: Configure Frontend

### 4.1 Navigate to Project Root

Open a **new terminal window** (keep backend running) and:

```bash
cd /Users/immanuelphillips/Downloads/projects/bid-gravel
```

### 4.2 Install Frontend Dependencies

```bash
npm install
```

This installs React, React Router, and other frontend dependencies.

### 4.3 Create Frontend Environment File (Optional)

```bash
cp .env.example .env
```

The default `VITE_API_URL=http://localhost:3000` should work, but you can edit `.env` if needed.

---

## Step 5: Start Frontend Server

### 5.1 Start Development Server

```bash
npm run dev
```

You should see:
```
  VITE v7.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### 5.2 Open in Browser

Open your browser and navigate to:
```
http://localhost:5173
```

You should see the BidGravel homepage!

---

## Step 6: Test the Application

### 6.1 Register a New User

1. Click "Register" in the top right
2. Fill in:
   - Name: Your name
   - Email: your@email.com
   - Password: (at least 6 characters)
3. Click "Register"

You should be automatically logged in and redirected to the home page.

### 6.2 Create Your First Auction

1. Click "Create Auction" in the navigation
2. Fill in the form:
   - Title: "Test Item"
   - Description: "This is a test auction item"
   - Category: "Electronics"
   - Starting Price: 10.00
   - Min Increment: 1.00
   - Duration: 24 (hours)
   - Upload at least one image
3. Click "Create Auction"

You should be redirected to "My Auctions" page.

### 6.3 View Your Auction

1. Click "Browse" in the navigation
2. You should see your auction listed
3. Click on it to view details

### 6.4 Test Bidding (Optional)

1. Open an incognito/private browser window
2. Register a second user
3. Navigate to your auction
4. Place a bid (must be >= starting price + min increment)
5. Refresh the original window to see the bid update

---

## Troubleshooting

### Backend Issues

**Problem**: `Error: Cannot connect to database`
- **Solution**: 
  1. Check PostgreSQL is running: `brew services list` (macOS) or `sudo systemctl status postgresql` (Linux)
  2. Verify DATABASE_URL in `backend/.env` is correct
  3. Test connection: `psql -U your_user -d bid_gravel`

**Problem**: `Prisma Client not found`
- **Solution**: Run `npx prisma generate` in the backend directory

**Problem**: `Port 3000 already in use`
- **Solution**: Change PORT in `backend/.env` to another port (e.g., 3001), then update `VITE_API_URL` in frontend `.env`

### Frontend Issues

**Problem**: `Failed to fetch` or CORS errors
- **Solution**: 
  1. Ensure backend is running on port 3000
  2. Check `FRONTEND_URL` in `backend/.env` matches your frontend URL
  3. Verify `VITE_API_URL` in frontend `.env` matches backend URL

**Problem**: Images not loading
- **Solution**: 
  1. Ensure `uploads` directory exists in backend folder
  2. Check backend is serving static files (should be automatic)
  3. Verify image URLs in browser console

### Database Issues

**Problem**: Migration fails
- **Solution**: 
  1. Drop and recreate database: `DROP DATABASE bid_gravel; CREATE DATABASE bid_gravel;`
  2. Run `npx prisma migrate dev` again

**Problem**: Tables not created
- **Solution**: 
  1. Check Prisma schema is correct: `backend/prisma/schema.prisma`
  2. Run `npx prisma migrate reset` (⚠️ deletes all data)
  3. Or manually check tables: `psql -d bid_gravel -c "\dt"`

---

## Quick Reference Commands

### Backend
```bash
cd backend
npm run start:dev          # Start dev server
npx prisma studio          # Open database GUI
npx prisma migrate dev     # Run migrations
npx prisma generate        # Generate Prisma client
```

### Frontend
```bash
npm run dev                # Start dev server
npm run build              # Build for production
npm run preview            # Preview production build
```

### Database
```bash
psql -d bid_gravel         # Connect to database
\dt                        # List tables (inside psql)
\d auctions                # Describe auctions table
```

---

## Next Steps After Setup

Once everything is running:

1. ✅ Explore all pages (Home, Browse, Create, My Auctions, Profile)
2. ✅ Create multiple auctions
3. ✅ Test bidding between different users
4. ✅ Check auction status changes when time expires
5. ✅ Review code structure and comments

---

## Production Deployment Notes

For production deployment, you'll need to:

1. **Backend**:
   - Use a strong `JWT_SECRET`
   - Set up proper CORS origins
   - Use cloud storage for images (S3, Cloudinary)
   - Set up environment variables securely
   - Use a production database

2. **Frontend**:
   - Build: `npm run build`
   - Serve from a static host (Vercel, Netlify, etc.)
   - Update `VITE_API_URL` to production API URL

3. **Database**:
   - Use managed PostgreSQL (AWS RDS, Heroku Postgres, etc.)
   - Set up database backups
   - Run migrations in production: `npx prisma migrate deploy`

---

## Need Help?

If you encounter issues:
1. Check the error message carefully
2. Verify all environment variables are set correctly
3. Ensure PostgreSQL is running
4. Check that ports 3000 and 5173 are available
5. Review the `ASSUMPTIONS.md` file for implementation details
