import asyncHandler from 'express-async-handler';
import GateAttempt from '../models/GateAttempt.js';
import GateQuestion from '../models/GateQuestion.js';
import GateQuiz from '../models/GateQuiz.js';

const addQuestionCount = async (quizzes) => {
  const quizIds = quizzes.map((quiz) => quiz._id);
  const counts = await GateQuestion.aggregate([
    { $match: { quizId: { $in: quizIds } } },
    { $group: { _id: '$quizId', count: { $sum: 1 } } },
  ]);

  const countMap = new Map(counts.map((item) => [String(item._id), item.count]));

  return quizzes.map((quiz) => ({
    ...quiz.toObject(),
    questionCount: countMap.get(String(quiz._id)) || 0,
  }));
};

export const getGateQuizzes = asyncHandler(async (req, res) => {
  const { year, subject, difficulty } = req.query;
  const query = { isPublished: true };

  if (year) {
    query.year = Number(year);
  }

  if (subject) {
    query.subject = subject;
  }

  if (difficulty) {
    query.difficulty = difficulty;
  }

  const quizzes = await GateQuiz.find(query).sort({ year: -1, subject: 1 });
  const enriched = await addQuestionCount(quizzes);
  res.json(enriched);
});

export const getGateQuizById = asyncHandler(async (req, res) => {
  const quiz = await GateQuiz.findById(req.params.quizId);

  if (!quiz || !quiz.isPublished) {
    res.status(404);
    throw new Error('GATE quiz not found');
  }

  const questions = await GateQuestion.find({ quizId: quiz._id })
    .sort({ order: 1, createdAt: 1 })
    .select('-correctAnswer -createdAt -updatedAt -quizId');

  res.json({
    ...quiz.toObject(),
    questions,
  });
});

export const getGateQuestions = asyncHandler(async (req, res) => {
  const questions = await GateQuestion.find({ quizId: req.params.quizId })
    .sort({ order: 1, createdAt: 1 })
    .select('-correctAnswer -createdAt -updatedAt -quizId');

  res.json(questions);
});

export const submitGateQuiz = asyncHandler(async (req, res) => {
  const { quizId, answers = [], durationTaken = 0 } = req.body;

  const quiz = await GateQuiz.findById(quizId);

  if (!quiz) {
    res.status(404);
    throw new Error('GATE quiz not found');
  }

  const questions = await GateQuestion.find({ quizId }).sort({ order: 1, createdAt: 1 });

  if (!questions.length) {
    res.status(400);
    throw new Error('GATE quiz has no questions');
  }

  const answerMap = new Map(answers.map((answer) => [String(answer.questionId), answer.selectedAnswer]));

  const evaluatedAnswers = questions.map((question) => {
    const selectedAnswer = answerMap.get(String(question._id)) || '';
    const isCorrect = selectedAnswer === question.correctAnswer;

    return {
      questionId: question._id,
      question: question.question,
      options: question.options,
      selectedAnswer,
      correctAnswer: question.correctAnswer,
      explanation: question.explanation,
      isCorrect,
    };
  });

  const correctAnswers = evaluatedAnswers.filter((answer) => answer.isCorrect).length;
  const totalQuestions = evaluatedAnswers.length;
  const percentage = Number(((correctAnswers / totalQuestions) * 100).toFixed(2));

  const attempt = await GateAttempt.create({
    userId: req.user._id,
    quizId,
    score: correctAnswers,
    correctAnswers,
    totalQuestions,
    percentage,
    durationTaken,
    answers: evaluatedAnswers,
  });

  const populatedAttempt = await GateAttempt.findById(attempt._id)
    .populate('quizId', 'title year subject difficulty timeLimit description')
    .populate('userId', 'name email');

  res.status(201).json(populatedAttempt);
});

export const getGateAttemptById = asyncHandler(async (req, res) => {
  const attempt = await GateAttempt.findById(req.params.attemptId)
    .populate('quizId', 'title year subject difficulty timeLimit description')
    .populate('userId', 'name email');

  if (!attempt) {
    res.status(404);
    throw new Error('GATE attempt not found');
  }

  const isOwner = String(attempt.userId._id) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isAdmin) {
    res.status(403);
    throw new Error('Not authorized to view this GATE attempt');
  }

  res.json(attempt);
});

export const getGateLeaderboard = asyncHandler(async (req, res) => {
  const topAttempts = await GateAttempt.find({})
    .sort({ percentage: -1, durationTaken: 1, submittedAt: 1 })
    .limit(10)
    .populate('userId', 'name')
    .populate('quizId', 'title subject year');

  const leaderboard = topAttempts.map((attempt, index) => ({
    rank: index + 1,
    user: attempt.userId?.name || 'Unknown User',
    quizTitle: attempt.quizId?.title || 'GATE Quiz',
    subject: attempt.quizId?.subject || '',
    year: attempt.quizId?.year || '',
    percentage: attempt.percentage,
    score: attempt.score,
    durationTaken: attempt.durationTaken,
    submittedAt: attempt.submittedAt,
  }));

  res.json(leaderboard);
});
