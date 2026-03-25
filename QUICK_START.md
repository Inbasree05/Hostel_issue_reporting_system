# MERN Stack Hostel Management System - Quick Start Guide

## 📦 What's Included

This is a complete MERN stack application with:
- **Backend**: Express.js server with MongoDB
- **Frontend**: React with React Router
- **API Documentation**: Swagger/OpenAPI
- **Authentication**: JWT-based auth with role-based access control
- **Database Models**: User, Issue, Hostel

## 🎯 Three User Roles

1. **Admin** - Full control over system, manage hostels, users, and view all issues
2. **Caretaker** - Manage issues for assigned hostel, assign work
3. **Student** - Report issues, track status

## ⚡ Quick Start (5 minutes)

### Step 1: MongoDB Atlas Setup (Recommended) 🌐
```bash
1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up (free account)
3. Create cluster (M0 free tier)
4. Create database user: hostel_admin
5. Whitelist your IP (or use 0.0.0.0/0 for dev)
6. Copy connection string
```

📖 **Detailed Guide**: See [MONGODB_ATLAS_SETUP.md](./MONGODB_ATLAS_SETUP.md)

Then update `backend/.env`:
```
MONGODB_URI=mongodb+srv://hostel_admin:YOUR_PASSWORD@your-cluster.mongodb.net/hostel_management?retryWrites=true&w=majority
```

### Step 2: Backend Setup
```bash
cd backend
npm install
```

Create `.env` file:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/hostel_management
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d
NODE_ENV=development
```

Start MongoDB and run:
```bash
npm run dev
```

✅ Backend runs on http://localhost:5000

### Step 2: Frontend Setup
```bash
cd frontend
npm install
npm start
```

✅ Frontend opens at http://localhost:3000

### Step 3: Login
- Select a role (Admin, Caretaker, or Student)
- Use any email and password: `password123`
- Click Sign In

## 📚 API Documentation

Visit http://localhost:5000/api/docs for interactive API documentation.

## 🎨 Main Features

### Student Workflow
1. Report issue with title, description, images
2. Select category and priority
3. Track the status in real-time
4. View comments and updates

### Caretaker Workflow
1. View issues for assigned hostel
2. Assign to team members
3. Update status (Pending → Assigned → In Progress → Resolved)
4. Add comments and notes

### Admin Workflow
1. Create and manage hostels
2. Create and manage users (admin, caretaker, student)
3. Assign caretakers to hostels
4. View all issues across hostels
5. Monitor system statistics

## 📁 File Structure

```
smart_hostel_new/
├── backend/              # Express API server
│   ├── src/
│   │   ├── config/      # DB & Swagger config
│   │   ├── controllers/ # Business logic
│   │   ├── models/      # MongoDB schemas
│   │   ├── routes/      # API endpoints
│   │   - server.js      # Entry point
│   ├── .env.example
│   └── package.json
│
├── frontend/             # React application
│   ├── src/
│   │   ├── pages/       # Login, Dashboard, etc
│   │   ├── context/     # Auth context
│   │   ├── services/    # API calls
│   │   - App.js         # Main component
│   ├── public/
│   └── package.json
│
└── README.md            # Full documentation
```

## 🔑 Key Technologies

- **Frontend**: React, React Router, Axios, Context API
- **Backend**: Express.js, Mongoose, JWT, Bcryptjs
- **Database**: MongoDB
- **Documentation**: Swagger/OpenAPI

## 🐛 Common Issues & Fixes

### "Cannot connect to MongoDB"
- Make sure MongoDB is running
- Check MONGODB_URI in .env

### "Port 5000 already in use"
- Kill the process or change PORT in .env

### "CORS errors"
- Backend CORS is already configured
- Ensure frontend is on port 3000

### "Token issues after logout"
- Clear browser localStorage
- Re-login to get a fresh token

## 📞 Next Steps

1. **Customize**: Modify colors, text, and branding
2. **Add Features**: Email notifications, SMS alerts, etc
3. **Deploy**: Deploy backend to Railway/Render, frontend to Vercel/Netlify
4. **Scaling**: Add caching, implement payment systems, etc

## 📖 Documentation

- Full README: See `README.md`
- Backend guide: See `backend/README.md`
- Frontend guide: See `frontend/README.md`

## 🚀 Ready to Deploy?

### Backend Deployment (Railway/Render)
1. Push code to GitHub
2. Connect repository to Railway/Render
3. Set environment variables
4. Deploy!

### Frontend Deployment (Vercel/Netlify)
1. Connect GitHub repository
2. Set API URL in environment
3. Deploy!

---

**Happy Coding! 🎉**

Build amazing hostel management experiences with HostelHub!
