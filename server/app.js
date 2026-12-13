
import bookingRoutes from './routes/bookingRoutes.js';
import equipmentRoutes from './routes/equipmentRoutes.js';
import labRoutes from './routes/labRoutes.js';
import protect, { authorizeRoles } from './middleware/authMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import express from 'express';
import cors from 'cors';

const app = express();

// Parse incoming JSON requests
app.use(express.json());

// Allow frontend requests
app.use(cors());
app.use('/api/auth', authRoutes);
app.use('/api/labs', labRoutes);
app.use('/api/equipment', equipmentRoutes);
app.use('/api/bookings', bookingRoutes);

// Backend health-check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'LabReserve API is healthy'
  });
});

// Centralized error handler
app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

export default app;
// Protected route - requires a valid JWT
app.get('/api/auth/profile', protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Profile retrieved successfully',
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role
    }
  });
});
app.get(
  '/api/admin/test',
  protect,
  authorizeRoles('admin'),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: 'Admin access granted'
    });
  }
);