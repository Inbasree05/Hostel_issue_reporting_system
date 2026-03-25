# 🏠 Complete MERN Stack Hostel Management System

## 📋 Overview
A fully functional hostel management system built with the MERN stack (MongoDB, Express.js, React.js, Node.js). This system manages 3 hostels with role-based access for Admin, Caretaker, and Student users.

## 🏗️ System Architecture

### **Backend (Node.js + Express + MongoDB)**
- **Authentication**: JWT with bcrypt password hashing
- **Database**: MongoDB with Mongoose ODM
- **API**: RESTful API with role-based middleware
- **Models**: User, Hostel, Room, Issue with proper relationships

### **Frontend (React.js)**
- **Authentication**: JWT token management
- **State Management**: Centralized data manager with real-time updates
- **Routing**: Protected routes with role-based redirects
- **UI**: Responsive design with modern CSS

## 🚀 Quick Setup

### **1. Prerequisites**
- Node.js (v14+)
- MongoDB (local or MongoDB Atlas)
- Git

### **2. Clone & Install**
```bash
git clone <your-repo>
cd smart_hostel_new

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### **3. Environment Setup**

#### **Backend (.env)**
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/hostel-management
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=30d
```

#### **Frontend (.env)**
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### **4. Database Setup**

#### **Option A: Local MongoDB**
```bash
# Start MongoDB service
sudo systemctl start mongod  # Linux/Mac
# OR
net start MongoDB  # Windows
```

#### **Option B: MongoDB Atlas**
1. Create free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create cluster and get connection string
3. Update `MONGODB_URI` in backend .env

### **5. Seed Database**
```bash
cd backend
npm run seed
```

This creates:
- 1 Admin user
- 3 Caretakers (one per hostel)
- 3 Students (one per hostel)
- 3 Hostels with rooms
- Sample issues

### **6. Start Applications**

#### **Terminal 1 - Backend**
```bash
cd backend
npm run dev
```

#### **Terminal 2 - Frontend**
```bash
cd frontend
npm start
```

## 🔐 Login Credentials

| Role | Email | Password | Hostel |
|------|-------|----------|---------|
| Admin | inbasrees.23it@kongu.edu | 1234 | All |
| Caretaker 1 | mownishaa@kongu.edu | 1234 | Kongu Men's Hostel |
| Caretaker 2 | priya@kongu.edu | 1234 | Kongu Women's Hostel |
| Caretaker 3 | ravi@kongu.edu | 1234 | Kongu International Hostel |
| Student 1 | john@kongu.edu | 1234 | Room 101, KMH |
| Student 2 | alice@kongu.edu | 1234 | Room W101, KWH |
| Student 3 | bob@kongu.edu | 1234 | Room I101, KIH |

## 🎯 Features

### **Admin Features**
- ✅ Create and manage 3 hostels
- ✅ Assign caretakers to hostels
- ✅ View all users and statistics
- ✅ Manage all issues system-wide
- ✅ User management (CRUD operations)

### **Caretaker Features**
- ✅ Dashboard with hostel information
- ✅ Add students to hostel
- ✅ Assign room numbers to students
- ✅ View student details and room availability
- ✅ Verify student-reported issues
- ✅ Assign issues to departments (Electrical, Plumbing, Maintenance)
- ✅ Update issue status (Pending → Verified → Assigned → Resolved)

### **Student Features**
- ✅ Login with @kongu.edu email validation
- ✅ View personal details and room information
- ✅ Report issues with images
- ✅ Track issue status in real-time
- ✅ View issue history

## 📊 Database Schema

### **Users Collection**
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: ['admin', 'caretaker', 'student'],
  hostelId: ObjectId (ref: 'Hostel'),
  roomId: ObjectId (ref: 'Room'),
  roomNumber: String,
  // Student specific fields
  rollNumber: String,
  course: String,
  year: String,
  guardianName: String,
  guardianPhone: String,
  // Caretaker specific fields
  department: String,
  employeeId: String,
  isActive: Boolean
}
```

### **Hostels Collection**
```javascript
{
  name: String,
  address: String,
  caretakerId: ObjectId (ref: 'User'),
  totalRooms: Number,
  occupiedRooms: Number,
  contactNumber: String,
  email: String,
  amenities: [String]
}
```

### **Rooms Collection**
```javascript
{
  roomNumber: String,
  hostelId: ObjectId (ref: 'Hostel'),
  capacity: Number,
  currentOccupancy: Number,
  occupiedBy: [ObjectId] (ref: 'User'),
  isAvailable: Boolean,
  roomType: ['single', 'double', 'triple', 'four'],
  floor: Number,
  status: ['available', 'occupied', 'maintenance']
}
```

### **Issues Collection**
```javascript
{
  studentId: ObjectId (ref: 'User'),
  hostelId: ObjectId (ref: 'Hostel'),
  title: String,
  description: String,
  category: ['maintenance', 'cleanliness', 'safety', 'utilities', 'other'],
  status: ['pending', 'verified', 'assigned', 'in-progress', 'resolved'],
  priority: ['low', 'medium', 'high'],
  department: ['Electrical', 'Plumbing', 'Maintenance', 'Cleaning', 'Security'],
  verifiedBy: ObjectId (ref: 'User'),
  assignedTo: ObjectId (ref: 'User'),
  comments: [{ userId: ObjectId, text: String, createdAt: Date }],
  images: [String]
}
```

## 🛠️ API Endpoints

### **Authentication**
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user

### **Issues**
- `GET /api/issues` - Get all issues (Admin/Caretaker)
- `GET /api/issues/my-issues` - Get student's issues
- `POST /api/issues` - Create new issue (Student)
- `PUT /api/issues/:id/verify` - Verify issue (Caretaker)
- `PUT /api/issues/:id/assign` - Assign to department (Caretaker)
- `PUT /api/issues/:id/status` - Update status (Caretaker)
- `POST /api/issues/:id/comment` - Add comment

### **Hostels**
- `GET /api/hostels` - Get all hostels
- `POST /api/hostels` - Create hostel (Admin)
- `PUT /api/hostels/:id` - Update hostel (Admin)

### **Rooms**
- `GET /api/rooms/hostel/:hostelId` - Get rooms by hostel
- `GET /api/rooms/available/:hostelId` - Get available rooms
- `POST /api/rooms/add-student` - Add student to room (Caretaker)
- `POST /api/rooms/remove-student` - Remove student from room (Caretaker)

### **Users**
- `GET /api/users` - Get all users (Admin)
- `POST /api/users` - Create user (Admin)
- `PUT /api/users/:id` - Update user (Admin)

## 🎨 Frontend Components

### **Pages**
- `Login.js` - Authentication page
- `Dashboard.js` - Role-based dashboard
- `CaretakerDashboardSimple.js` - Caretaker specific dashboard
- `ReportIssue.js` - Issue reporting form
- `IssueTracker.js` - Issue tracking and management
- `AdminManagement.js` - Admin management panel

### **Services**
- `api.js` - API service functions
- `dataManager.js` - Centralized state management
- `demoData.js` - Demo data for development

### **Context**
- `AuthContext.js` - Authentication context and state

## 🔧 Development

### **Available Scripts**

#### **Backend**
```bash
npm start          # Production server
npm run dev        # Development with nodemon
npm run seed       # Seed database with initial data
npm test           # Run tests
```

#### **Frontend**
```bash
npm start          # Development server
npm run build      # Production build
npm test           # Run tests
```

### **Project Structure**
```
smart_hostel_new/
├── backend/
│   ├── src/
│   │   ├── controllers/    # Route controllers
│   │   ├── models/         # Mongoose models
│   │   ├── routes/         # API routes
│   │   ├── middleware/     # Custom middleware
│   │   ├── utils/          # Utility functions
│   │   └── server.js       # Server entry point
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API and data services
│   │   ├── context/        # React contexts
│   │   └── App.js          # App entry point
│   └── package.json
└── README.md
```

## 🐛 Troubleshooting

### **Common Issues**

#### **1. Database Connection Error**
```bash
# Check MongoDB is running
mongosh

# Check connection string in .env
MONGODB_URI=mongodb://localhost:27017/hostel-management
```

#### **2. CORS Error**
- Ensure backend CORS allows frontend URL
- Check `REACT_APP_API_URL` in frontend .env

#### **3. Authentication Issues**
- Clear browser localStorage
- Check JWT_SECRET in backend .env
- Verify user credentials

#### **4. Frontend Not Loading**
- Check both backend and frontend are running
- Verify API endpoints are accessible
- Check browser console for errors

### **Debug Mode**
```bash
# Backend debug
DEBUG=* npm run dev

# Frontend debug
# Open browser developer tools
# Check Network tab for API calls
# Check Console for errors
```

## 🚀 Deployment

### **Backend Deployment (Heroku)**
```bash
# Install Heroku CLI
heroku create your-app-name
heroku config:set NODE_ENV=production
heroku config:set MONGODB_URI=your-mongodb-atlas-uri
heroku config:set JWT_SECRET=your-jwt-secret
git push heroku main
```

### **Frontend Deployment (Netlify/Vercel)**
```bash
# Build for production
cd frontend
npm run build

# Deploy build folder to Netlify/Vercel
# Set REACT_APP_API_URL to deployed backend URL
```

## 📝 License

This project is licensed under the ISC License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📞 Support

For support and questions, please open an issue in the repository.
