# HostelHub Frontend - Setup Instructions

## Prerequisites
- Node.js v14+
- npm or yarn

## Installation

1. Install dependencies:
```bash
npm install
```

## Running the Application

### Development:
```bash
npm start
```

The app will open at http://localhost:3000

### Build for Production:
```bash
npm run build
```

## Project Structure

- `src/pages/` - Page components (Login, Dashboard, etc)
- `src/components/` - Reusable components
- `src/services/` - API integration
- `src/context/` - State management (Auth)
- `src/styles/` - CSS stylesheets

## Features

### Authentication
- Role-based login (Admin, Caretaker, Student)
- JWT token management
- Persistent sessions

### Pages
1. **Login** - Select role and login
2. **Dashboard** - Role-specific home
3. **Report Issue** - Create issues with images
4. **Issue Tracker** - View and manage issues

## Configuration

API backend URL is configured in `src/services/api.js`:
```javascript
const API_URL = 'http://localhost:5000/api';
```

Change this to match your backend server address.

## Demo Credentials

Use any email with these password for testing:
- Email: any@example.com
- Password: password123
- Role: Select from Admin, Caretaker, or Student

## Styling

- Main styles: `src/App.css`
- Responsive design for mobile/tablet/desktop
- Color scheme: Purple gradient (#667eea to #764ba2)

## Available Scripts

- `npm start` - Run development server
- `npm build` - Create production build
- `npm test` - Run tests
- `npm eject` - Advanced: eject from create-react-app (irreversible)
