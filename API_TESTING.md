# API Testing Guide

## Base URL
```
http://localhost:5000/api
```

## Authentication

All endpoints (except login and register) require:
```
Authorization: Bearer <JWT_TOKEN>
```

---

## Auth Endpoints

### Register User
```
POST /auth/register
Content-Type: application/json

{
  "name": "Test User",
  "email": "test@example.com",
  "password": "password123",
  "role": "student",
  "hostelId": "optional_hostel_id"
}

Response: 201
{
  "message": "User registered successfully",
  "token": "eyJhbGc...",
  "user": {
    "id": "...",
    "name": "Test User",
    "email": "test@example.com",
    "role": "student"
  }
}
```

### Login User
```
POST /auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "password123",
  "role": "student"
}

Response: 200
{
  "message": "Login successful",
  "token": "eyJhbGc...",
  "user": {
    "id": "...",
    "name": "Test User",
    "email": "test@example.com",
    "role": "student",
    "hostelId": "..."
  }
}
```

### Get Current User
```
GET /auth/me
Authorization: Bearer <TOKEN>

Response: 200
{
  "user": {
    "_id": "...",
    "name": "Test User",
    "email": "test@example.com",
    "role": "student",
    ...
  }
}
```

---

## Hostel Endpoints

### Create Hostel (Admin Only)
```
POST /hostels
Authorization: Bearer <ADMIN_TOKEN>
Content-Type: application/json

{
  "name": "North Campus Hostel",
  "address": "123 Campus Road",
  "city": "New York",
  "state": "NY",
  "pincode": "10001",
  "totalRooms": 50,
  "contactNumber": "+1-555-0100",
  "email": "contact@hostel.com",
  "amenities": ["WiFi", "Gym", "Library"]
}

Response: 201
{
  "message": "Hostel created successfully",
  "hostel": { /* hostel data */ }
}
```

### Get All Hostels
```
GET /hostels
Authorization: Bearer <TOKEN>

Response: 200
{
  "hostels": [ /* array of hostels */ ]
}
```

### Get Hostel by ID
```
GET /hostels/:id
Authorization: Bearer <TOKEN>

Response: 200
{
  "hostel": { /* hostel data */ }
}
```

### Update Hostel (Admin Only)
```
PUT /hostels/:id
Authorization: Bearer <ADMIN_TOKEN>
Content-Type: application/json

{
  "name": "Updated Hostel Name",
  "totalRooms": 60
}

Response: 200
{
  "message": "Hostel updated successfully",
  "hostel": { /* updated hostel */ }
}
```

### Assign Caretaker (Admin Only)
```
POST /hostels/assign-caretaker
Authorization: Bearer <ADMIN_TOKEN>
Content-Type: application/json

{
  "hostelId": "hostel_object_id",
  "caretakerId": "caretaker_object_id"
}

Response: 200
{
  "message": "Caretaker assigned successfully",
  "hostel": { /* updated hostel */ }
}
```

### Delete Hostel (Admin Only)
```
DELETE /hostels/:id
Authorization: Bearer <ADMIN_TOKEN>

Response: 200
{
  "message": "Hostel deleted successfully"
}
```

---

## Issue Endpoints

### Create Issue (Student)
```
POST /issues
Authorization: Bearer <STUDENT_TOKEN>
Content-Type: application/json

{
  "title": "Broken tap in room 105",
  "description": "The tap in the bathroom is leaking",
  "category": "maintenance",
  "priority": "high",
  "hostelId": "hostel_object_id",
  "images": ["image_url_1", "image_url_2"]
}

Response: 201
{
  "message": "Issue reported successfully",
  "issue": { /* issue data */ }
}
```

### Get All Issues (Admin, Caretaker)
```
GET /issues
Authorization: Bearer <TOKEN>

Query Parameters (optional):
- status: pending | assigned | in-progress | resolved
- priority: low | medium | high
- hostelId: specific_hostel_id

Response: 200
{
  "issues": [ /* array of issues */ ]
}
```

### Get My Issues (Student)
```
GET /issues/my-issues
Authorization: Bearer <STUDENT_TOKEN>

Response: 200
{
  "issues": [ /* student's issues */ ]
}
```

### Get Issue by ID
```
GET /issues/:id
Authorization: Bearer <TOKEN>

Response: 200
{
  "issue": { /* issue data with comments */ }
}
```

### Update Issue (Caretaker, Admin)
```
PUT /issues/:id
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "status": "in-progress",
  "priority": "medium",
  "assignedTo": "caretaker_object_id"
}

Response: 200
{
  "message": "Issue updated successfully",
  "issue": { /* updated issue */ }
}
```

### Add Comment to Issue
```
POST /issues/:id/comment
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "text": "Started working on this issue"
}

Response: 200
{
  "message": "Comment added successfully",
  "issue": { /* issue with new comment */ }
}
```

### Delete Issue (Admin Only)
```
DELETE /issues/:id
Authorization: Bearer <ADMIN_TOKEN>

Response: 200
{
  "message": "Issue deleted successfully"
}
```

---

## User Endpoints

### Get All Users (Admin)
```
GET /users
Authorization: Bearer <ADMIN_TOKEN>

Response: 200
{
  "users": [ /* array of users */ ]
}
```

### Get User by ID
```
GET /users/:id
Authorization: Bearer <TOKEN>

Response: 200
{
  "user": { /* user data */ }
}
```

### Update User Profile
```
PUT /users/:id
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "name": "Updated Name",
  "phone": "+1-555-0101",
  "profileImage": "image_url"
}

Response: 200
{
  "message": "User updated successfully",
  "user": { /* updated user */ }
}
```

### Delete User (Admin Only)
```
DELETE /users/:id
Authorization: Bearer <ADMIN_TOKEN>

Response: 200
{
  "message": "User deleted successfully"
}
```

---

## cURL Examples

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "role": "student"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "role": "student"
  }'
```

### Get Hostels (with token)
```bash
curl -X GET http://localhost:5000/api/hostels \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Create Issue
```bash
curl -X POST http://localhost:5000/api/issues \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Broken tap",
    "description": "Tap is leaking",
    "category": "maintenance",
    "priority": "high",
    "hostelId": "hostel_id"
  }'
```

---

## Error Responses

### 400 Bad Request
```json
{
  "message": "Please provide all required fields"
}
```

### 401 Unauthorized
```json
{
  "message": "Invalid token"
}
```

### 403 Forbidden
```json
{
  "message": "Access denied"
}
```

### 404 Not Found
```json
{
  "message": "Resource not found"
}
```

### 500 Server Error
```json
{
  "message": "Error description",
  "error": "Detailed error message"
}
```

---

## Testing Tips

1. **Use Postman or Insomnia**: Import these examples into a REST client
2. **Save Tokens**: Store JWT after login and use in subsequent requests
3. **Test Role Access**: Try accessing admin endpoints with student token
4. **Check Status Codes**: Verify response status codes match expectations
5. **Validate Data**: Check all fields are returned correctly

---

**Happy Testing! 🚀**
