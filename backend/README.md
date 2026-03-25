# HostelHub Backend - Setup Instructions

## Prerequisites
- Node.js v14+
- MongoDB
- npm or yarn

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file from `.env.example`:
```bash
cp .env.example .env
```

3. Configure MongoDB connection in `.env`

## Running the Server

### Development (with hot reload):
```bash
npm run dev
```

### Production:
```bash
npm start
```

Server starts on port 5000 by default.

## API Documentation

Once the server is running, visit:
- Swagger UI: http://localhost:5000/api/docs
- Health Check: http://localhost:5000/api/health

## Project Structure

- `src/config/` - Configuration files (database, swagger)
- `src/controllers/` - Business logic
- `src/middleware/` - Authentication & authorization
- `src/models/` - MongoDB schemas
- `src/routes/` - API route definitions

## Database Models

### User
- name, email, password, role (admin/caretaker/student)
- hostelId (reference to Hostel)
- phone, profileImage, isActive

### Hostel
- name, address, city, state, pincode
- caretakerId (reference to User)
- totalRooms, amenities

### Issue
- studentId, hostelId (references)
- title, description, category, priority
- status (pending/assigned/in-progress/resolved)
- images, assignedTo, comments

## Testing

Create test users via API:

```bash
POST http://localhost:5000/api/auth/register
{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "password123",
  "role": "admin"
}
```

Then login to get JWT token:

```bash
POST http://localhost:5000/api/auth/login
{
  "email": "admin@example.com",
  "password": "password123",
  "role": "admin"
}
```

Use the returned token in Authorization header:
```
Authorization: Bearer <token>
```
