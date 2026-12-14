# ⚠️ PostgreSQL Password Error

The backend tried to connect to PostgreSQL but failed with: `password authentication failed`

## Fix This:

### Option 1: Update the PostgreSQL Password (Recommended)
1. Open `server\.env` in your editor
2. Find the line: `DB_PASSWORD=postgres`
3. Change it to your actual PostgreSQL password

**Don't know your PostgreSQL password?** → See Option 2 or 3 below

---

### Option 2: Reset PostgreSQL Password (Windows)

If you remember installing PostgreSQL but forgot the password:

1. Open PostgreSQL Command Line (pgAdmin or psql)
2. Run this command to reset the postgres user password:
```sql
ALTER USER postgres WITH PASSWORD 'your_new_password';
```
3. Update `server\.env` with the new password

---

### Option 3: Fresh PostgreSQL Installation

If you don't have PostgreSQL or want a clean installation:

1. **Uninstall PostgreSQL** (if installed)
   - Control Panel → Programs → Uninstall a program
   - Search for "PostgreSQL" and uninstall

2. **Download PostgreSQL 15 for Windows**
   - Visit: https://www.postgresql.org/download/windows/
   - Click "Download the installer"

3. **Install PostgreSQL**
   - Run the installer
   - **Remember this password** - use it for the postgres user
   - Keep all other settings as default
   - Port: 5432 (default)

4. **Update server\.env**
   ```env
   DB_PASSWORD=your_password_here
   ```

---

### Option 4: Use Docker (Easy - No Local Install)

If you have Docker installed:

```batch
docker run --name neurosync-db -e POSTGRES_PASSWORD=postgres -d -p 5432:5432 postgres:15
```

Then use `postgres` as the password in `server\.env` (already set!)

---

## After Fixing the Password:

Run this command in the `server` folder:
```bash
npm run db:setup
```

You should see: ✅ Database setup completed successfully!

Then start the backend:
```bash
npm run dev
```

---

## Quick Troubleshooting:

**"ERROR: PostgreSQL is not running"**
→ Make sure PostgreSQL service is started
→ On Windows: Services → Find "postgresql" → Right-click → Start

**Still getting connection error?**
→ Check these values in `server\.env`:
  - DB_HOST=localhost (correct)
  - DB_PORT=5432 (correct - unless you changed it during install)
  - DB_USER=postgres (correct for default install)
  - DB_PASSWORD=??? (the one YOU remember)

**Need help?**
→ Email/ask your PostgreSQL administrator for credentials
→ Check installation email or documentation
