# Demo Data for Hostel Management System

This file contains the demo data used to showcase the hostel management application features.

## Available Demo Data

### Issues (5 sample issues)
1. **Leaking faucet in Room 201** - Maintenance, Medium priority, Pending
2. **Broken AC in Study Room** - Utilities, High priority, In Progress
3. **Mess Hall Cleaning Issue** - Cleanliness, Medium priority, Resolved
4. **Faulty Electrical Socket in Room 105** - Safety, High priority, Assigned
5. **WiFi Connection Issues** - Utilities, Medium priority, Pending

### Hostels (3 hostels)
1. **Gandhi Hostel** - Capacity: 200, Current: 186, Caretaker: James Caretaker
2. **Nehru Hostel** - Capacity: 150, Current: 142, Caretaker: Robert Caretaker  
3. **Tagore Hostel** - Capacity: 180, Current: 165, Caretaker: Not assigned

### Users (6 demo users)
1. **Admin User** - admin@hostel.com
2. **James Caretaker** - james@hostel.com (Manages Gandhi Hostel)
3. **Robert Caretaker** - robert@hostel.com (Manages Nehru Hostel)
4. **John Student** - john@student.com (Gandhi Hostel)
5. **Mike Student** - mike@student.com (Gandhi Hostel)
6. **Sarah Student** - sarah@student.com (Nehru Hostel)

## How to Use Demo Mode

1. Go to the login page
2. Leave email and password fields empty
3. Select a role (admin, caretaker, or student)
4. Click "Sign In"

## Features Demonstrated

### Admin Dashboard
- View overall statistics (total issues, pending, in progress, hostels)
- System-wide management capabilities
- Access to all hostels and users

### Caretaker Dashboard  
- View assigned hostel information
- Track issue statistics for their hostel
- Manage issues assigned to them

### Student Dashboard
- View personal hostel information
- Track their reported issues
- Quick access to report new issues

### Issue Tracker
- View issues based on user role
- Students see only their issues
- Admin/Caretakers see all issues
- Add comments and update status

### Report Issue
- Create new issues with categories and priorities
- Image upload support (demo only shows file names)
- Form validation and error handling

## Data Relationships

- Each student is assigned to a specific hostel
- Each caretaker manages a specific hostel
- Issues are associated with hostels and reported by students
- Comments show user interactions on issues

## Note

This demo data is hardcoded for demonstration purposes. In a production environment, all data would be stored in a database and managed through the API endpoints.
