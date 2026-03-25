# HostelHub - Database Models Documentation

## User Model

```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (enum: 'admin', 'caretaker', 'student'),
  hostelId: ObjectId (reference to Hostel),
  phone: String,
  profileImage: String,
  isActive: Boolean (default: true),
  createdAt: Date,
  updatedAt: Date
}
```

**Methods:**
- `matchPassword(enteredPassword)` - Compare passwords

## Hostel Model

```javascript
{
  name: String,
  address: String,
  city: String,
  state: String,
  pincode: String,
  caretakerId: ObjectId (reference to User),
  totalRooms: Number,
  occupiedRooms: Number,
  contactNumber: String,
  email: String,
  amenities: [String],
  createdAt: Date,
  updatedAt: Date
}
```

## Issue Model

```javascript
{
  studentId: ObjectId (reference to User),
  hostelId: ObjectId (reference to Hostel),
  title: String,
  description: String,
  category: String (enum: 'maintenance', 'cleanliness', 'safety', 'utilities', 'other'),
  status: String (enum: 'pending', 'assigned', 'in-progress', 'resolved'),
  priority: String (enum: 'low', 'medium', 'high'),
  images: [String],
  assignedTo: ObjectId (reference to User),
  comments: [
    {
      userId: ObjectId (reference to User),
      text: String,
      createdAt: Date
    }
  ],
  resolvedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

## Relationships

- **User** ←→ **Hostel** (One caretaker manages one hostel)
- **User** (Student) → **Issue** (One student can report many issues)
- **Hostel** → **Issue** (One hostel can have many issues)
- **User** (Caretaker/Admin) → **Issue** (Can assign and manage issues)

## API Responses

### Success Response
```json
{
  "message": "Operation successful",
  "data": { /* data */ }
}
```

### Error Response
```json
{
  "message": "Error description",
  "error": "Detailed error"
}
```

## Authentication Flow

1. User registers with email, password, and role
2. Password is hashed using bcryptjs before storing
3. User logs in with email, password, and role
4. Server returns JWT token valid for 7 days
5. Token is stored in localStorage
6. Token is sent in Authorization header for all requests
7. Protected routes verify token and user role
