import express from 'express';

import {
  createBooking,
  getMyBookings,
  getAllBookings,
  updateBookingStatus,
  cancelBooking
} from '../controllers/bookingController.js';

import protect, { authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// Student and Faculty: create booking requests
router.post(
  '/',
  protect,
  authorizeRoles('student', 'faculty'),
  createBooking
);

// Student and Faculty: view their own bookings
router.get('/my', protect, getMyBookings);

// Admin: view all booking requests
router.get(
  '/',
  protect,
  authorizeRoles('admin'),
  getAllBookings
);

// Admin: approve or reject bookings
router.patch(
  '/:id/status',
  protect,
  authorizeRoles('admin'),
  updateBookingStatus
);

// Student and Faculty: cancel their own pending bookings
router.patch('/:id/cancel', protect, cancelBooking);

export default router;