
import mongoose from 'mongoose';

const labSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Lab name is required'],
      trim: true
    },

    code: {
      type: String,
      required: [true, 'Lab code is required'],
      unique: true,
      uppercase: true,
      trim: true
    },

    building: {
      type: String,
      required: [true, 'Building name is required'],
      trim: true
    },

    roomNumber: {
      type: String,
      required: [true, 'Room number is required'],
      trim: true
    },

    capacity: {
      type: Number,
      required: [true, 'Lab capacity is required'],
      min: [1, 'Capacity must be at least 1']
    },

    description: {
      type: String,
      trim: true,
      default: ''
    },

    isAvailable: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

const Lab = mongoose.model('Lab', labSchema);

export default Lab;
