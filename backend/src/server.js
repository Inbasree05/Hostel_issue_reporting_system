require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpecs = require('./config/swagger');
const connectDB = require('./config/database');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Connect to MongoDB and start server
const startServer = async () => {
  try {
    await connectDB();

    // Swagger documentation - wrap in try/catch to prevent crashes
    try {
      app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpecs));
    } catch (swaggerError) {
      console.warn('⚠️ Warning: Swagger setup failed, continuing without Swagger UI:', swaggerError.message);
    }

    // Routes
    try {
      const authRoutes = require('./routes/authRoutes');
      const issueRoutes = require('./routes/issueRoutes');
      const hostelRoutes = require('./routes/hostelRoutes');
      const userRoutes = require('./routes/userRoutes');
      const roomRoutes = require('./routes/roomRoutes');
      const announcementRoutes = require('./routes/announcementRoutes');
      const analyticsRoutes = require('./routes/analyticsRoutes');
      const notificationRoutes = require('./routes/notificationRoutes');
      const requestRoutes = require('./routes/requestRoutes');
      const messRoutes = require('./routes/messRoutes');

      app.use('/api/auth', authRoutes);
      app.use('/api/issues', issueRoutes);
      app.use('/api/hostels', hostelRoutes);
      app.use('/api/users', userRoutes);
      app.use('/api/rooms', roomRoutes);
      app.use('/api/announcements', announcementRoutes);
      app.use('/api/analytics', analyticsRoutes);
      app.use('/api/notifications', notificationRoutes);
      app.use('/api/requests', requestRoutes);
      app.use('/api/mess', messRoutes);
    } catch (routeError) {
      console.error('❌ Error loading routes:', routeError.message);
      throw routeError;
    }

    // Favicon endpoint
    app.get('/favicon.ico', (req, res) => {
      res.status(204).send();
    });

    // Health check route
    app.get('/api/health', (req, res) => {
      res.status(200).json({ message: 'Server is running' });
    });

    // Error handling middleware
    app.use((err, req, res, next) => {
      console.error(err.stack);
      res.status(500).json({ message: 'Something went wrong!', error: err.message });
    });

    // 404 handler
    app.use((req, res) => {
      res.status(404).json({ message: 'Route not found' });
    });

    const PORT = process.env.PORT || 5000;
    const http = require('http');
    const { initializeSocket } = require('./socket');

    const httpServer = http.createServer(app);
    initializeSocket(httpServer);

    const server = httpServer.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      console.log(`Swagger documentation available at http://localhost:${PORT}/api/docs`);
      console.log(`Socket.io server initialized`);
    });

    // Handle server errors
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} is already in use. Please free up the port and try again.`);
        process.exit(1);
      } else {
        console.error('Server error:', err);
        process.exit(1);
      }
    });

    // Graceful shutdown
    process.on('SIGTERM', () => {
      console.log('SIGTERM received, shutting down gracefully...');
      server.close(() => {
        console.log('Server closed');
        process.exit(0);
      });
    });

    process.on('SIGINT', () => {
      console.log('SIGINT received, shutting down gracefully...');
      server.close(() => {
        console.log('Server closed');
        process.exit(0);
      });
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
