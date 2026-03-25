# MongoDB Atlas Setup Guide 🚀

## Step-by-Step MongoDB Atlas Configuration

### 1. Create MongoDB Atlas Account

1. Go to https://www.mongodb.com/cloud/atlas
2. Click "Start free"
3. Sign up with email or Google account
4. Verify your email

### 2. Create Organization & Project

1. Create a new organization (e.g., "HostelHub")
2. Create a project (e.g., "Hostel Management")
3. Click "Create a Cluster"

### 3. Create Cluster

1. Choose **M0 (Free)** tier
2. Select your cloud provider (AWS, Google Cloud, Azure)
3. Select your region (choose closest to you)
   - Example: `us-east-1` (US), `ap-south-1` (India), `eu-west-1` (Europe)
4. Click "Create Cluster"
5. **Wait 5-10 minutes** for cluster to deploy

### 4. Add Database User

Once cluster is created:

1. Go to **Security** → **Database Access**
2. Click **"Add New Database User"**
3. Enter username: `hostel_admin`
4. Set password: Create a strong password (save it!)
   - Example: `mongodb@Hostel#2024`
5. Select **Read and write to any database**
6. Click **"Add User"**

### 5. Whitelist Your IP Address

1. Go to **Security** → **Network Access**
2. Click **"Add IP Address"**
3. Option A: Add your current IP
   - Click "Add Current IP Address"
4. Option B: Allow all (for development only)
   - Click "Add Entry"
   - Type `0.0.0.0/0`
   - Click "Confirm"
5. Click **"Confirm"**

### 6. Get Connection String

1. Go to **Databases**
2. Click the **"Connect"** button on your cluster
3. Choose **"Connect your application"**
4. Select **Node.js** from the driver list
5. Copy the connection string

Your string will look like:
```
mongodb+srv://hostel_admin:<password>@your-cluster.mongodb.net/hostel_management?retryWrites=true&w=majority
```

### 7. Update .env File

In your `backend/.env` file:

```env
# Replace these values with your Atlas details
MONGODB_URI=mongodb+srv://hostel_admin:YOUR_PASSWORD@your-cluster.mongodb.net/hostel_management?retryWrites=true&w=majority
JWT_SECRET=your_jwt_secret_key_here_change_this
JWT_EXPIRE=7d
NODE_ENV=development
```

**Important:** Replace:
- `YOUR_PASSWORD` → Your actual database password
- `your-cluster` → Your actual cluster name (from connection string)

### 8. Create Database (Optional)

The database will be created automatically when your app first connects, but you can pre-create it:

1. Go to **Databases** → **Browse Collections**
2. Click **"Create Database"**
3. Database name: `hostel_management`
4. Collection name: `users` (optional)
5. Click **"Create"**

### 9. Test Connection

Run your backend:
```bash
cd backend
npm run dev
```

Check the console for:
```
MongoDB connected successfully
Server is running on port 5000
```

---

## Common Issues & Solutions

### Issue: "ENOTFOUND" or "connect ECONNREFUSED"
**Solution:** Check your connection string doesn't have typos

### Issue: "authentication failed"
**Solution:** Verify the password is correct (use exact password you set)

### Issue: "IP address not whitelisted"
**Solution:** Add your IP in Network Access, or allow 0.0.0.0/0

### Issue: "Connection timeout"
**Solution:** Wait for cluster to finish deploying (can take 10 minutes)

### Issue: Special characters in password
**Solution:** If your password has special characters, URL-encode them:
- `@` → `%40`
- `!` → `%21`
- `#` → `%23`
- `$` → `%24`

Example: Password `p@ss#123` becomes `p%40ss%23123`

---

## Connection String Format

```
mongodb+srv://[username]:[password]@[cluster].mongodb.net/[database]?retryWrites=true&w=majority
```

- **username**: `hostel_admin`
- **password**: Your database user password
- **cluster**: Your cluster name (e.g., `hostel-cluster`)
- **database**: `hostel_management`

---

## Atlas Features (Free Tier)

✅ **Included:**
- 512 MB storage
- 100 connections
- Real-time backups
- Monitoring
- Built-in security
- 3 replicas included

✅ **No Credit Card Required**

---

## Scaling Later

When you need more capacity:
- Easy upgrade to M1, M2, M5 tiers
- Automatic scaling available
- Reserved instances for cost savings

---

## Backup & Recovery

MongoDB Atlas automatically backs up your data:

1. Go to **Backup** section
2. View backup history
3. Restore from any backup point
4. Export data as needed

---

## Security Best Practices

✅ Use strong passwords (12+ characters with numbers & symbols)
✅ Use IP whitelist instead of 0.0.0.0/0 in production
✅ Enable two-factor authentication on your Atlas account
✅ Use different passwords for development and production
✅ Regularly rotate database user passwords
✅ Monitor activity in the Activity Feed

---

## Next Steps

1. ✅ Create MongoDB Atlas account
2. ✅ Create cluster and user
3. ✅ Whitelist IP address
4. ✅ Copy connection string
5. ✅ Update `.env` file
6. ✅ Start backend: `npm run dev`
7. ✅ Start frontend: `npm start`

---

## Need Help?

- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [Connection Troubleshooting](https://docs.atlas.mongodb.com/troubleshoot-connection/)
- [Atlas Security](https://docs.atlas.mongodb.com/security/)

---

**You're all set! Your hostel management app is ready to use with MongoDB Atlas! 🎉**
