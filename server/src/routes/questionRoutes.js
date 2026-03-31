import express from 'express';
import { addQuestion, deleteQuestion, updateQuestion } from '../controllers/questionController.js';
import { adminOnly, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/:quizId', protect, adminOnly, addQuestion);
router.put('/:id', protect, adminOnly, updateQuestion);
router.delete('/:id', protect, adminOnly, deleteQuestion);

export default router;
