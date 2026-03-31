import express from 'express';
import {
  getGateAttemptById,
  getGateLeaderboard,
  getGateQuestions,
  getGateQuizById,
  getGateQuizzes,
  submitGateQuiz,
} from '../controllers/gateQuizController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getGateQuizzes);
router.get('/leaderboard', getGateLeaderboard);
router.get('/questions/:quizId', protect, getGateQuestions);
router.get('/:quizId', protect, getGateQuizById);
router.post('/submit-gate-quiz', protect, submitGateQuiz);
router.get('/attempts/:attemptId', protect, getGateAttemptById);

export default router;
