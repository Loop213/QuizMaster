import express from 'express';
import { getUserHistory } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/history', protect, getUserHistory);

export default router;
