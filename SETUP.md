# Hostel Management System - Development Setup Guide

## Prerequisites
- Git
- Node.js v14+ ([Download](https://nodejs.org/))
- MongoDB (Local or [Atlas](https://www.mongodb.com/cloud/atlas))
- npm or yarn
- Docker (Optional, for containerized MongoDB)

## Option 1: MongoDB Atlas (Cloud) - Recommended ✨

### Steps:
1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up for free account
3. Create a new project
4. Create a cluster (choose M0 free tier)
5. Wait for cluster to deploy (5-10 minutes)
6. Click "Connect"
7. Add your IP to whitelist (or allow all: 0.0.0.0/0)
8. Create database user:
   - Username: `hostel_admin`
   - Password: Create a strong password
9. Choose "Connect your application"
10. Copy the connection string

### Update .env:
Replace `MONGODB_URI` with your Atlas connection string:
```
MONGODB_URI=mongodb+srv://hostel_admin:YOUR_PASSWORD@your-cluster.mongodb.net/hostel_management?retryWrites=true&w=majority
```

**Note:** Replace `YOUR_PASSWORD` with the actual password you created

---

## Option 2: Local MongoDB Setup

### Windows
1. Download MongoDB from https://www.mongodb.com/try/download/community
2. Run the installer
3. MongoDB will start automatically
4. Update .env: `MONGODB_URI=mongodb://localhost:27017/hostel_management`

### macOS
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
# Update .env: MONGODB_URI=mongodb://localhost:27017/hostel_management
```

### Linux
```bash
sudo apt-get install mongodb
sudo systemctl start mongod
# Update .env: MONGODB_URI=mongodb://localhost:27017/hostel_management
```

## Option 3: Docker Setup

Ensure Docker is installed, then run:

```bash
docker-compose up -d
```

This starts MongoDB on port 27017 with:
- Username: root
- Password: password

Update `.env`:
```
MONGODB_URI=mongodb://root:password@localhost:27017/hostel_management?authSource=admin
```

## Backend Setup

1. Navigate to backend folder:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` from template:
   ```bash
   cp .env.example .env
   ```

4. Update `.env` with your MongoDB URI and JWT secret

5. Start development server:
   ```bash
   npm run dev
   ```

   Server will be available at: **http://localhost:5000**
   
   API Docs at: **http://localhost:5000/api/docs**

## Frontend Setup

1. In a new terminal, navigate to frontend:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start development server:
   ```bash
   npm start
   ```

   App will open at: **http://localhost:3000**

## Test the Application

1. Go to http://localhost:3000
2. Select a role (Admin, Caretaker, or Student)
3. Use any email and password: `password123`
4. Click Sign In

## Troubleshooting

### MongoDB Connection Error
```
MongooseError: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:** Start MongoDB service or check MONGODB_URI in .env

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution:** Kill the process or change PORT in .env

### Cannot find module
**Solution:** Run `npm install` in the appropriate folder

### CORS Error
**Solution:** Check that backend URL in `frontend/src/services/api.js` matches your backend address

## Database Initialization

To add test data:

1. Start backend (ensures MongoDB connection)
2. Call register endpoint:
   ```bash
   POST http://localhost:5000/api/auth/register
   
   {
     "name": "Test Admin",
     "email": "admin@test.com",
     "password": "password123",
     "role": "admin"
   }
   ```

3. Login with the registered credentials

## Project Commands

### Backend
- `npm run dev` - Start with auto-reload
- `npm start` - Start production
- `npm test` - Run tests

### Frontend
- `npm start` - Start dev server
- `npm run build` - Create production build
- `npm test` - Run tests

## Environment Variables Reference

### Backend (.env)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/hostel_management
JWT_SECRET=your_random_secret_key
JWT_EXPIRE=7d
NODE_ENV=development
```

### Frontend
Backend URL configured in `src/services/api.js`:
```javascript
const API_URL = 'http://localhost:5000/api';
```

## API Testing with Curl

Get JWT token:
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@test.com",
    "password": "password123",
    "role": "admin"
  }'
```

Use token in requests:
```bash
curl -X GET http://localhost:5000/api/hostels \
  -H "Authorization: Bearer <YOUR_TOKEN>"
```

## Next Steps

1. Explore API documentation at http://localhost:5000/api/docs
2. Test different user roles
3. Create hostels and manage issues
4. Customize styling and components
5. Deploy to production

## Support & Resources

- [React Documentation](https://react.dev)
- [Express.js Documentation](https://expressjs.com)
- [MongoDB Documentation](https://docs.mongodb.com)
- [JWT.io](https://jwt.io)

---

**Ready to develop! Start building amazing features! 🚀**
