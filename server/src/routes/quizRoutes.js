import express from 'express';
import {
  createQuiz,
  deleteQuiz,
  getAllQuizzesForAdmin,
  getLeaderboard,
  getPublishedQuizzes,
  getQuizById,
  getQuizForAttempt,
  updateQuiz,
} from '../controllers/quizController.js';
import { adminOnly, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getPublishedQuizzes);
router.get('/admin/all', protect, adminOnly, getAllQuizzesForAdmin);
router.get('/leaderboard', getLeaderboard);
router.get('/:id/leaderboard', getLeaderboard);
router.get('/:id/attempt', protect, getQuizForAttempt);
router.get('/:id', protect, adminOnly, getQuizById);
router.post('/', protect, adminOnly, createQuiz);
router.put('/:id', protect, adminOnly, updateQuiz);
router.delete('/:id', protect, adminOnly, deleteQuiz);

export default router;
