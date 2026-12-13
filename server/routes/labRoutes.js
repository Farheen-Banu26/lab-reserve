
import express from 'express';

import {
  createLab,
  getLabs,
  getLabById,
  updateLab,
  deleteLab
} from '../controllers/labController.js';

import protect, {
  authorizeRoles
} from '../middleware/authMiddleware.js';

const router = express.Router();

// Anyone can view laboratories
router.get('/', getLabs);
router.get('/:id', getLabById);

// Only admins can manage laboratories
router.post('/', protect, authorizeRoles('admin'), createLab);
router.put('/:id', protect, authorizeRoles('admin'), updateLab);
router.delete('/:id', protect, authorizeRoles('admin'), deleteLab);

export default router;
