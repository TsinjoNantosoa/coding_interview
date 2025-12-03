# Database Setup Instructions

## PostgreSQL Configuration

**Database:** `coding_interview`  
**User:** `tsinjo`  
**Password:** `nantosoa`  
**Port:** `5432` (default)

---

## Quick Setup (Local Development)

### 1. Install PostgreSQL (if not already installed)

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
```

**macOS (Homebrew):**
```bash
brew install postgresql
brew services start postgresql
```

**Windows:**
Download and install from https://www.postgresql.org/download/windows/

---

### 2. Create Database and User

```bash
# Connect as postgres superuser
sudo -u postgres psql

# Or on macOS/Windows:
psql postgres
```

Run these SQL commands:
```sql
-- Create user
CREATE USER tsinjo WITH PASSWORD 'nantosoa';

-- Create database
CREATE DATABASE coding_interview OWNER tsinjo;

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE coding_interview TO tsinjo;

-- Exit
\q
```

---

### 3. Apply Schema

```bash
# From backend directory
psql -U tsinjo -d coding_interview -f database/schema.sql

# You may be prompted for password: nantosoa
```

---

### 4. Configure Environment Variables

Create `.env` file in `backend/` directory:

```env
# Server
PORT=3000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=coding_interview
DB_USER=tsinjo
DB_PASSWORD=nantosoa

# JWT Secret (generate with: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
```

---

### 5. Verify Connection

Test the database connection:

```bash
cd backend
node -e "
const { Pool } = require('pg');
const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'coding_interview',
  user: 'tsinjo',
  password: 'nantosoa'
});
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('❌ Connection failed:', err.message);
  } else {
    console.log('✅ Connected to PostgreSQL at:', res.rows[0].now);
  }
  pool.end();
});
"
```

---

## Database Schema Overview

### Tables

**`users`**
- User accounts (candidates, recruiters, admins)
- Fields: id, username, email, password_hash, full_name, role
- Indexes on email and username

**`sessions`**
- Persistent coding sessions
- Fields: id (UUID), owner_id, code, language, title, status
- Linked to users via owner_id

**`session_participants`**
- Track who joined each session
- Many-to-many relationship between users and sessions

**`session_snapshots`**
- Code snapshots for replay feature
- Auto-saved or manual snapshots

---

## Default Users (for testing)

| Username | Email | Password | Role |
|----------|-------|----------|------|
| tsinjo | tsinjo@example.com | password123 | admin |
| demo_candidate | candidate@example.com | password123 | candidate |
| demo_recruiter | recruiter@example.com | password123 | recruiter |

⚠️ **Change these passwords in production!**

---

## Useful Commands

```bash
# Connect to database
psql -U tsinjo -d coding_interview

# List tables
\dt

# Describe table
\d users

# View all users
SELECT id, username, email, role FROM users;

# View all sessions
SELECT id, owner_id, language, status, created_at FROM sessions;

# Drop and recreate database (⚠️ DESTRUCTIVE)
psql -U postgres -c "DROP DATABASE IF EXISTS coding_interview;"
psql -U postgres -c "CREATE DATABASE coding_interview OWNER tsinjo;"
psql -U tsinjo -d coding_interview -f database/schema.sql
```

---

## Troubleshooting

### "Peer authentication failed"
Edit `/etc/postgresql/<version>/main/pg_hba.conf` and change:
```
local   all   all   peer
```
to:
```
local   all   all   md5
```
Then restart: `sudo service postgresql restart`

### "Database does not exist"
Run the CREATE DATABASE command from step 2

### "Permission denied"
Grant privileges: `GRANT ALL PRIVILEGES ON DATABASE coding_interview TO tsinjo;`

---

## Production (Render.com)

The `render.yaml` already includes PostgreSQL setup. When deploying:

1. Render will create the database automatically
2. Update environment variables in Render dashboard
3. Run migration: Connect via Render's PostgreSQL shell and apply `schema.sql`

---

## Backup & Restore

**Backup:**
```bash
pg_dump -U tsinjo coding_interview > backup.sql
```

**Restore:**
```bash
psql -U tsinjo coding_interview < backup.sql
```

---

## Next Steps

After database setup:
1. Start backend: `npm run dev`
2. Backend will connect to PostgreSQL automatically
3. Test auth endpoints: `/api/auth/signup`, `/api/auth/login`
4. Start frontend: `npm run dev` (in frontend directory)
