import express from 'express';

import {
  createEquipment,
  getEquipment,
  getEquipmentById,
  updateEquipment,
  deleteEquipment
} from '../controllers/equipmentController.js';

import protect, { authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// Anyone can view equipment
router.get('/', getEquipment);
router.get('/:id', getEquipmentById);

// Only admins can manage equipment
router.post('/', protect, authorizeRoles('admin'), createEquipment);
router.put('/:id', protect, authorizeRoles('admin'), updateEquipment);
router.delete('/:id', protect, authorizeRoles('admin'), deleteEquipment);

export default router;