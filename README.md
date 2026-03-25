# HostelHub - MERN Stack Hostel Management System

A comprehensive hostel management system built with MERN stack (MongoDB, Express, React, Node.js) with role-based access control for Admin, Caretaker, and Student users.

## 🎯 Features

### Admin Dashboard
- Manage all hostels
- Manage users (students, caretakers)
- View all issues across hostels
- Assign caretakers to hostels
- Monitor analytics and reports

### Caretaker Dashboard
- View issues for their assigned hostel
- Assign issues to team members
- Update issue status and priority
- Track progress of repairs and maintenance
- Add comments and notes

### Student Dashboard
- Report issues with images
- Track the status of reported issues
- View issue history
- Add comments to issues
- Real-time notifications

### Issue Management
- Create issue reports with images
- Categorize issues (Maintenance, Cleanliness, Safety, Utilities, Other)
- Set priority levels (Low, Medium, High)
- Track issue status (Pending, Assigned, In Progress, Resolved)
- Comment system for updates
- Image upload support

## 📋 Project Structure

```
smart_hostel_new/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js
│   │   │   └── swagger.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── issueController.js
│   │   │   └── hostelController.js
│   │   ├── middleware/
│   │   │   └── auth.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Issue.js
│   │   │   └── Hostel.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── issueRoutes.js
│   │   │   ├── hostelRoutes.js
│   │   │   └── userRoutes.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── context/
    │   │   └── AuthContext.js
    │   ├── pages/
    │   │   ├── Login.js
    │   │   ├── Dashboard.js
    │   │   ├── ReportIssue.js
    │   │   └── IssueTracker.js
    │   ├── services/
    │   │   └── api.js
    │   ├── styles/
    │   ├── App.js
    │   ├── index.js
    │   └── App.css
    ├── public/
    │   └── index.html
    └── package.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB Atlas Account (Free) - [Sign up here](https://www.mongodb.com/cloud/atlas)
- npm or yarn

**MongoDB Setup:**
- **Recommended 🌟**: Use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (Cloud, Free tier available)
- **Alternative**: Local MongoDB or Docker

For detailed MongoDB Atlas setup, see [MONGODB_ATLAS_SETUP.md](./MONGODB_ATLAS_SETUP.md)

### Backend Setup

1. Navigate to backend folder:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (copy from `.env.example`):
```bash
PORT=5000
MONGODB_URI=mongodb://localhost:27017/hostel_management
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=7d
NODE_ENV=development
```

4. Start MongoDB (if running locally):
```bash
# Windows
mongod

# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

5. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

Access Swagger API documentation at: `http://localhost:5000/api/docs`

### Frontend Setup

1. Navigate to frontend folder:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will open at `http://localhost:3000`

## 🔐 Authentication

### Demo Credentials

You can use any email with the following roles:

**Admin Login:**
- Email: admin@example.com
- Password: password123
- Role: Admin

**Caretaker Login:**
- Email: caretaker@example.com
- Password: password123
- Role: Caretaker

**Student Login:**
- Email: student@example.com
- Password: password123
- Role: Student

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires auth)

### Issues
- `POST /api/issues` - Create an issue (Student)
- `GET /api/issues` - Get all issues (Admin, Caretaker)
- `GET /api/issues/my-issues` - Get student's issues
- `GET /api/issues/:id` - Get issue details
- `PUT /api/issues/:id` - Update issue status/priority
- `POST /api/issues/:id/comment` - Add comment to issue
- `DELETE /api/issues/:id` - Delete issue (Admin only)

### Hostels
- `POST /api/hostels` - Create hostel (Admin)
- `GET /api/hostels` - Get all hostels
- `GET /api/hostels/:id` - Get hostel details
- `PUT /api/hostels/:id` - Update hostel (Admin)
- `POST /api/hostels/assign-caretaker` - Assign caretaker (Admin)
- `DELETE /api/hostels/:id` - Delete hostel (Admin)

### Users
- `GET /api/users` - Get all users (Admin)
- `GET /api/users/:id` - Get user details
- `PUT /api/users/:id` - Update user profile
- `DELETE /api/users/:id` - Delete user (Admin)

## 🎨 UI Components

### Pages
1. **Login** - Role-based login interface
2. **Dashboard** - Role-specific dashboard
3. **Report Issue** - Create new issue with images
4. **Issue Tracker** - View and track issues

### Features
- Responsive design
- Role-based access control
- Real-time status updates
- Comment system
- Image upload support
- Search and filter capabilities

## 🔄 Workflow

### Student Perspective
1. Login to the system
2. Report an issue with description and images
3. Track the status of the issue
4. Receive updates from caretaker
5. View resolved issues

### Caretaker Perspective
1. View issues reported for their hostel
2. Assign issues to team members
3. Update issue status as work progresses
4. Communicate through comments
5. Mark issues as resolved

### Admin Perspective
1. Manage all hostels
2. Create and manage users
3. View all issues across all hostels
4. Generate reports
5. Assign caretakers to hostels

## 🛠️ Technologies Used

### Backend
- Express.js - Web framework
- MongoDB - Database
- Mongoose - ODM
- JWT - Authentication
- Bcryptjs - Password hashing
- Swagger - API documentation

### Frontend
- React - UI library
- React Router - Routing
- Axios - HTTP client
- Context API - State management
- CSS3 - Styling

## 📝 Environment Variables

### Backend (.env)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/hostel_management
JWT_SECRET=your_secure_secret_key
JWT_EXPIRE=7d
NODE_ENV=development
```

## 🚨 Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running
- Check MONGODB_URI in .env
- Verify MongoDB port (default: 27017)

### CORS Issues
- Update the frontend proxy in package.json if needed
- Check backend CORS configuration

### Token Issues
- Clear localStorage in browser
- Re-login with correct credentials
- Check JWT_SECRET consistency

## 📄 License

This project is open source and available under the MIT License.

## 👥 Support

For support and questions, please create an issue in the repository.

## 🔄 Future Enhancements

- Multi-language support
- Mobile app
- Email notifications
- SMS alerts
- Advanced analytics
- Budget management
- Inventory tracking
- Staff scheduling
- Visitor management
- Feedback system

---

**Built with ❤️ for efficient hostel management**
