# Quick Start Guide (SQLite - No Database Setup!)

This guide uses SQLite for instant testing - no PostgreSQL setup required!

## ⚡ Super Quick Setup (5 minutes)

### Step 1: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 2: Set Up Database (SQLite - Automatic!)

The `.env` file is already configured for SQLite. Just run:

```bash
npx prisma generate
npx prisma migrate dev --name init
```

This creates a local `dev.db` file - no database server needed!

### Step 3: Create Uploads Directory

```bash
mkdir -p uploads
```

### Step 4: Start Backend

```bash
npm run start:dev
```

Backend will run on `http://localhost:3000` ✅

---

### Step 5: Install Frontend Dependencies

Open a **NEW terminal window**:

```bash
cd /Users/immanuelphillips/Downloads/projects/bid-gravel
npm install
```

### Step 6: Start Frontend

```bash
npm run dev
```

Frontend will run on `http://localhost:5173` ✅

---

## 🎉 You're Done!

Open `http://localhost:5173` in your browser and start testing!

1. **Register** a new user
2. **Create** an auction
3. **Browse** auctions
4. **Place bids** (use incognito window for second user)

---

## 📝 What's Different with SQLite?

- ✅ **No PostgreSQL installation needed**
- ✅ **No database server to run**
- ✅ **Database stored in `backend/dev.db` file**
- ✅ **Everything else works exactly the same!**

---

## 🔄 Switching to PostgreSQL Later

When you're ready to use PostgreSQL:

1. Update `backend/prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```

2. Update `backend/.env`:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/bid_gravel?schema=public"
   ```

3. Run migrations:
   ```bash
   npx prisma migrate dev
   ```

That's it! The code works with both SQLite and PostgreSQL.

---

## 🗑️ Reset Database (Start Fresh)

To clear all data and start over:

```bash
cd backend
rm dev.db
npx prisma migrate dev --name init
```

---

## 📊 View Database

Open Prisma Studio to see your data:

```bash
cd backend
npx prisma studio
```

This opens a web interface at `http://localhost:5555` where you can browse all tables and data!
