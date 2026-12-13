import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Booking user is required']
    },

    lab: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lab',
      required: [true, 'Laboratory is required']
    },

    equipment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Equipment',
      default: null
    },

    title: {
      type: String,
      required: [true, 'Booking purpose is required'],
      trim: true
    },

    description: {
      type: String,
      trim: true,
      default: ''
    },

    bookingDate: {
      type: Date,
      required: [true, 'Booking date is required']
    },

    startTime: {
      type: String,
      required: [true, 'Start time is required']
    },

    endTime: {
      type: String,
      required: [true, 'End time is required']
    },

    participants: {
      type: Number,
      required: [true, 'Participant count is required'],
      min: [1, 'At least one participant is required']
    },

    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'cancelled'],
      default: 'pending'
    },

    adminRemarks: {
      type: String,
      trim: true,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

// Validate the time range.
bookingSchema.pre('validate', function () {
  const timePattern = /^([01]\d|2[0-3]):([0-5]\d)$/;

  if (
    this.startTime &&
    this.endTime &&
    timePattern.test(this.startTime) &&
    timePattern.test(this.endTime) &&
    this.startTime >= this.endTime
  ) {
    this.invalidate('endTime', 'End time must be later than start time');
  }
});

const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;