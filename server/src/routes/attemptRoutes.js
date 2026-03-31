import express from 'express';
import { getAttemptById, submitAttempt } from '../controllers/attemptController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, submitAttempt);
router.get('/:id', protect, getAttemptById);

export default router;
