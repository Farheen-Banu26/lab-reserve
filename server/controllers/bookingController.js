
import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Lab from '../models/Lab.js';
import Equipment from '../models/Equipment.js';

const isValidId = (id) => mongoose.isObjectIdOrHexString(id);

const timePattern = /^([01]\d|2[0-3]):([0-5]\d)$/;

// Get today's date and time in the institution's timezone.
const getIndiaDateTime = () => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value])
  );

  return {
    date: `${values.year}-${values.month}-${values.day}`,
    time: `${values.hour}:${values.minute}`
  };
};

// Check whether a booking date and start time are in the past.
const isPastBookingTime = (bookingDate, startTime) => {
  const current = getIndiaDateTime();

  if (bookingDate < current.date) return true;

  if (bookingDate === current.date) {
    return startTime <= current.time;
  }

  return false;
};

// Create a booking request (Student and Faculty)
export const createBooking = async (req, res, next) => {
  try {
    const {
      lab,
      equipment,
      title,
      description,
      bookingDate,
      startTime,
      endTime,
      participants
    } = req.body;

    if (
      !lab ||
      !title ||
      !bookingDate ||
      !startTime ||
      !endTime ||
      participants === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required booking details'
      });
    }

    if (!isValidId(lab)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid laboratory ID'
      });
    }

    if (equipment && !isValidId(equipment)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid equipment ID'
      });
    }

    if (
      !timePattern.test(startTime) ||
      !timePattern.test(endTime) ||
      startTime >= endTime
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid time range'
      });
    }

    if (
      typeof bookingDate !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(bookingDate)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid booking date'
      });
    }

    const parsedDate = new Date(`${bookingDate}T00:00:00.000Z`);

    if (
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== bookingDate
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking date'
      });
    }

    if (isPastBookingTime(bookingDate, startTime)) {
      return res.status(400).json({
        success: false,
        message: 'Booking date and start time must be in the future'
      });
    }

    const bookingDay = parsedDate;

    const participantCount = Number(participants);

    if (
      !Number.isInteger(participantCount) ||
      participantCount < 1
    ) {
      return res.status(400).json({
        success: false,
        message: 'Participants must be a positive whole number'
      });
    }

    const labExists = await Lab.findById(lab);

    if (!labExists || !labExists.isAvailable) {
      return res.status(404).json({
        success: false,
        message: 'Laboratory not found or unavailable'
      });
    }

    if (participantCount > labExists.capacity) {
      return res.status(400).json({
        success: false,
        message: `Participant count exceeds laboratory capacity of ${labExists.capacity}`
      });
    }

    if (equipment) {
      const equipmentExists = await Equipment.findById(equipment);

      if (
        !equipmentExists ||
        !equipmentExists.isAvailable ||
        equipmentExists.condition !== 'good' ||
        equipmentExists.lab.toString() !== lab
      ) {
        return res.status(400).json({
          success: false,
          message: 'Equipment is unavailable, not in good condition, or does not belong to this laboratory'
        });
      }
    }

    const booking = await Booking.create({
      user: req.user._id,
      lab,
      equipment: equipment || null,
      title,
      description,
      bookingDate: bookingDay,
      startTime,
      endTime,
      participants: participantCount
    });

    res.status(201).json({
      success: true,
      message: 'Booking request submitted successfully',
      booking
    });
  } catch (error) {
    next(error);
  }
};

// Get bookings belonging to the logged-in user
export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('lab', 'name code building roomNumber')
      .populate('equipment', 'name code')
      .sort({ bookingDate: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (error) {
    next(error);
  }
};

// Admin: View all booking requests
export const getAllBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate('user', 'name email role')
      .populate('lab', 'name code building roomNumber')
      .populate('equipment', 'name code')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Approve or reject a booking
export const updateBookingStatus = async (req, res, next) => {
  try {
    const { status, adminRemarks } = req.body;

    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking ID'
      });
    }

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be approved or rejected'
      });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (booking.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending bookings can be reviewed'
      });
    }

    if (status === 'approved') {
      const lab = await Lab.findById(booking.lab);

      if (!lab || !lab.isAvailable) {
        return res.status(409).json({
          success: false,
          message: 'The laboratory no longer exists or is unavailable'
        });
      }

      if (booking.participants > lab.capacity) {
        return res.status(409).json({
          success: false,
          message: 'Participant count exceeds the current laboratory capacity'
        });
      }

      if (booking.equipment) {
        const equipment = await Equipment.findById(booking.equipment);

        if (
          !equipment ||
          !equipment.isAvailable ||
          equipment.condition !== 'good' ||
          equipment.lab.toString() !== booking.lab.toString()
        ) {
          return res.status(409).json({
            success: false,
            message: 'The equipment is unavailable, not in good condition, or no longer belongs to this laboratory'
          });
        }
      }

      // Do not approve expired booking requests.
      const bookingDateString = booking.bookingDate
        .toISOString()
        .slice(0, 10);

      if (isPastBookingTime(bookingDateString, booking.startTime)) {
        return res.status(409).json({
          success: false,
          message: 'This booking has expired and cannot be approved'
        });
      }

      const dayStart = new Date(booking.bookingDate);
      dayStart.setUTCHours(0, 0, 0, 0);

      const dayEnd = new Date(dayStart);
      dayEnd.setUTCDate(dayEnd.getUTCDate() + 1);

      const existingBookings = await Booking.find({
        _id: { $ne: booking._id },
        lab: booking.lab,
        bookingDate: { $gte: dayStart, $lt: dayEnd },
        status: 'approved'
      });

      const conflict = existingBookings.some((existing) => {
        const overlaps =
          booking.startTime < existing.endTime &&
          booking.endTime > existing.startTime;

        if (!overlaps) return false;

        if (!booking.equipment || !existing.equipment) {
          return true;
        }

        return booking.equipment.toString() ===
          existing.equipment.toString();
      });

      if (conflict) {
        return res.status(409).json({
          success: false,
          message: 'This time slot conflicts with an approved booking'
        });
      }
    }

    booking.status = status;
    booking.adminRemarks = adminRemarks || '';

    await booking.save();

    res.status(200).json({
      success: true,
      message: `Booking ${status} successfully`,
      booking
    });
  } catch (error) {
    next(error);
  }
};

// User: Cancel their own pending booking
export const cancelBooking = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking ID'
      });
    }

    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (booking.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending bookings can be cancelled'
      });
    }

    booking.status = 'cancelled';
    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      booking
    });
  } catch (error) {
    next(error);
  }
};
