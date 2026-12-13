import mongoose from 'mongoose';
import Equipment from '../models/Equipment.js';
import Lab from '../models/Lab.js';

const isValidId = (id) => mongoose.isObjectIdOrHexString(id);

// Create equipment (Admin only)
export const createEquipment = async (req, res, next) => {
  try {
    const { name, code, lab, quantity, condition, description } = req.body;

    if (!name || !code || !lab || quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, code, lab and quantity'
      });
    }

    if (!isValidId(lab)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid laboratory ID'
      });
    }

    const labExists = await Lab.findById(lab);

    if (!labExists) {
      return res.status(404).json({
        success: false,
        message: 'Laboratory not found'
      });
    }

    const equipment = await Equipment.create({
      name,
      code,
      lab,
      quantity,
      condition,
      description
    });

    res.status(201).json({
      success: true,
      message: 'Equipment created successfully',
      equipment
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'This equipment code already exists in this laboratory'
      });
    }

    next(error);
  }
};

// Get all equipment
export const getEquipment = async (req, res, next) => {
  try {
    const equipment = await Equipment.find()
      .populate('lab', 'name code building roomNumber')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: equipment.length,
      equipment
    });
  } catch (error) {
    next(error);
  }
};

// Get equipment by ID
export const getEquipmentById = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid equipment ID'
      });
    }

    const equipment = await Equipment.findById(req.params.id)
      .populate('lab', 'name code building roomNumber');

    if (!equipment) {
      return res.status(404).json({
        success: false,
        message: 'Equipment not found'
      });
    }

    res.status(200).json({
      success: true,
      equipment
    });
  } catch (error) {
    next(error);
  }
};

// Update equipment (Admin only)
export const updateEquipment = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid equipment ID'
      });
    }

    const allowedFields = [
      'name',
      'quantity',
      'condition',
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

    const equipment = await Equipment.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).populate('lab', 'name code building roomNumber');

    if (!equipment) {
      return res.status(404).json({
        success: false,
        message: 'Equipment not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Equipment updated successfully',
      equipment
    });
  } catch (error) {
    next(error);
  }
};

// Delete equipment (Admin only)
export const deleteEquipment = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid equipment ID'
      });
    }

    const equipment = await Equipment.findByIdAndDelete(req.params.id);

    if (!equipment) {
      return res.status(404).json({
        success: false,
        message: 'Equipment not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Equipment deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};