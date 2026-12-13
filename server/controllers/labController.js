
import mongoose from 'mongoose';
import Lab from '../models/Lab.js';

// Validate MongoDB ObjectId
const isValidLabId = (id) => {
  return mongoose.isObjectIdOrHexString(id);
};

// Create a laboratory (Admin only)
export const createLab = async (req, res, next) => {
  try {
    const {
      name,
      code,
      building,
      roomNumber,
      capacity,
      description
    } = req.body;

    if (!name || !code || !building || !roomNumber || capacity === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required lab details'
      });
    }

    const lab = await Lab.create({
      name,
      code,
      building,
      roomNumber,
      capacity,
      description
    });

    res.status(201).json({
      success: true,
      message: 'Laboratory created successfully',
      lab
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A laboratory with this code already exists'
      });
    }

    next(error);
  }
};

// Get all laboratories
export const getLabs = async (req, res, next) => {
  try {
    const labs = await Lab.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: labs.length,
      labs
    });
  } catch (error) {
    next(error);
  }
};

// Get one laboratory
export const getLabById = async (req, res, next) => {
  try {
    if (!isValidLabId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid laboratory ID'
      });
    }

    const lab = await Lab.findById(req.params.id);

    if (!lab) {
      return res.status(404).json({
        success: false,
        message: 'Laboratory not found'
      });
    }

    res.status(200).json({
      success: true,
      lab
    });
  } catch (error) {
    next(error);
  }
};

// Update laboratory (Admin only)
export const updateLab = async (req, res, next) => {
  try {
    if (!isValidLabId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid laboratory ID'
      });
    }

    const allowedFields = [
      'name',
      'building',
      'roomNumber',
      'capacity',
      'description',
      'isAvailable'
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields provided for update'
      });
    }

    const lab = await Lab.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!lab) {
      return res.status(404).json({
        success: false,
        message: 'Laboratory not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Laboratory updated successfully',
      lab
    });
  } catch (error) {
    next(error);
  }
};

// Delete laboratory (Admin only)
export const deleteLab = async (req, res, next) => {
  try {
    if (!isValidLabId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid laboratory ID'
      });
    }

    const lab = await Lab.findByIdAndDelete(req.params.id);

    if (!lab) {
      return res.status(404).json({
        success: false,
        message: 'Laboratory not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Laboratory deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
