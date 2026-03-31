import asyncHandler from 'express-async-handler';
import Attempt from '../models/Attempt.js';
import Question from '../models/Question.js';
import Quiz from '../models/Quiz.js';

const withQuestionCount = async (quizzes) => {
  const quizIds = quizzes.map((quiz) => quiz._id);
  const counts = await Question.aggregate([
    { $match: { quizId: { $in: quizIds } } },
    { $group: { _id: '$quizId', count: { $sum: 1 } } },
  ]);

  const countMap = new Map(counts.map((item) => [String(item._id), item.count]));

  return quizzes.map((quiz) => ({
    ...quiz.toObject(),
    questionCount: countMap.get(String(quiz._id)) || 0,
  }));
};

export const getPublishedQuizzes = asyncHandler(async (req, res) => {
  const { category, difficulty, search } = req.query;
  const query = { isPublished: true };

  if (category) {
    query.category = category;
  }

  if (difficulty) {
    query.difficulty = difficulty;
  }

  if (search) {
    query.title = { $regex: search, $options: 'i' };
  }

  const quizzes = await Quiz.find(query).populate('createdBy', 'name').sort({ createdAt: -1 });
  const enriched = await withQuestionCount(quizzes);
  res.json(enriched);
});

export const getAllQuizzesForAdmin = asyncHandler(async (req, res) => {
  const quizzes = await Quiz.find({})
    .populate('createdBy', 'name')
    .sort({ createdAt: -1 });

  const enriched = await withQuestionCount(quizzes);
  res.json(enriched);
});

export const getQuizForAttempt = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findById(req.params.id).populate('createdBy', 'name');

  if (!quiz || !quiz.isPublished) {
    res.status(404);
    throw new Error('Quiz not found');
  }

  const existingAttempt = await Attempt.findOne({
    userId: req.user._id,
    quizId: quiz._id,
  }).select('_id submittedAt score percentage');

  const questions = await Question.find({ quizId: quiz._id })
    .sort({ order: 1, createdAt: 1 })
    .select('-correctAnswer -quizId -createdAt -updatedAt');

  res.json({
    ...quiz.toObject(),
    hasAttempted: Boolean(existingAttempt),
    existingAttempt,
    questions,
  });
});

export const getQuizById = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findById(req.params.id).populate('createdBy', 'name email');

  if (!quiz) {
    res.status(404);
    throw new Error('Quiz not found');
  }

  const questions = await Question.find({ quizId: quiz._id }).sort({ order: 1, createdAt: 1 });
  res.json({ ...quiz.toObject(), questions });
});

export const createQuiz = asyncHandler(async (req, res) => {
  const { title, description, timeLimit, category, difficulty, isPublished } = req.body;

  if (!title || !description || !timeLimit) {
    res.status(400);
    throw new Error('Title, description, and time limit are required');
  }

  const quiz = await Quiz.create({
    title,
    description,
    timeLimit,
    category,
    difficulty,
    isPublished: typeof isPublished === 'boolean' ? isPublished : true,
    createdBy: req.user._id,
  });

  res.status(201).json(quiz);
});

export const updateQuiz = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findById(req.params.id);

  if (!quiz) {
    res.status(404);
    throw new Error('Quiz not found');
  }

  Object.assign(quiz, req.body);
  const updatedQuiz = await quiz.save();
  res.json(updatedQuiz);
});

export const deleteQuiz = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findById(req.params.id);

  if (!quiz) {
    res.status(404);
    throw new Error('Quiz not found');
  }

  await Question.deleteMany({ quizId: quiz._id });
  await Attempt.deleteMany({ quizId: quiz._id });
  await quiz.deleteOne();

  res.json({ message: 'Quiz deleted successfully' });
});

export const getLeaderboard = asyncHandler(async (req, res) => {
  const filter = req.params.id ? { quizId: req.params.id } : {};
  const topAttempts = await Attempt.find(filter)
    .sort({ percentage: -1, durationTaken: 1, submittedAt: 1 })
    .limit(10)
    .populate('userId', 'name')
    .populate('quizId', 'title');

  const leaderboard = topAttempts.map((attempt, index) => ({
    rank: index + 1,
    user: attempt.userId?.name || 'Unknown User',
    quizTitle: attempt.quizId?.title || 'Quiz',
    percentage: attempt.percentage,
    score: attempt.score,
    durationTaken: attempt.durationTaken,
    submittedAt: attempt.submittedAt,
  }));

  res.json(leaderboard);
});
