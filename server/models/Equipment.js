import mongoose from 'mongoose';

const equipmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Equipment name is required'],
      trim: true
    },

    code: {
      type: String,
      required: [true, 'Equipment code is required'],
      uppercase: true,
      trim: true
    },

    lab: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lab',
      required: [true, 'Laboratory reference is required']
    },

    quantity: {
      type: Number,
      required: [true, 'Equipment quantity is required'],
      min: [1, 'Quantity must be at least 1']
    },

    condition: {
      type: String,
      enum: ['good', 'maintenance', 'damaged'],
      default: 'good'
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

// Equipment codes must be unique within each laboratory.
equipmentSchema.index({ lab: 1, code: 1 }, { unique: true });

const Equipment = mongoose.model('Equipment', equipmentSchema);

export default Equipment;