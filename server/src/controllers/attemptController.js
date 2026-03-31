import asyncHandler from 'express-async-handler';
import Attempt from '../models/Attempt.js';
import Question from '../models/Question.js';
import Quiz from '../models/Quiz.js';

export const submitAttempt = asyncHandler(async (req, res) => {
  const { quizId, answers = [], durationTaken = 0 } = req.body;

  const quiz = await Quiz.findById(quizId);
  if (!quiz) {
    res.status(404);
    throw new Error('Quiz not found');
  }

  const existingAttempt = await Attempt.findOne({
    userId: req.user._id,
    quizId,
  });

  if (existingAttempt) {
    res.status(400);
    throw new Error('You have already attempted this quiz');
  }

  const questions = await Question.find({ quizId }).sort({ order: 1, createdAt: 1 });

  if (!questions.length) {
    res.status(400);
    throw new Error('Quiz has no questions');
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
      isCorrect,
    };
  });

  const correctAnswers = evaluatedAnswers.filter((answer) => answer.isCorrect).length;
  const totalQuestions = questions.length;
  const percentage = Number(((correctAnswers / totalQuestions) * 100).toFixed(2));

  const attempt = await Attempt.create({
    userId: req.user._id,
    quizId,
    score: correctAnswers,
    correctAnswers,
    totalQuestions,
    percentage,
    durationTaken,
    answers: evaluatedAnswers,
  });

  const populatedAttempt = await Attempt.findById(attempt._id)
    .populate('quizId', 'title description category difficulty timeLimit')
    .populate('userId', 'name email');

  res.status(201).json(populatedAttempt);
});

export const getAttemptById = asyncHandler(async (req, res) => {
  const attempt = await Attempt.findById(req.params.id)
    .populate('quizId', 'title description category difficulty timeLimit')
    .populate('userId', 'name email');

  if (!attempt) {
    res.status(404);
    throw new Error('Attempt not found');
  }

  const isOwner = String(attempt.userId._id) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isAdmin) {
    res.status(403);
    throw new Error('Not authorized to view this attempt');
  }

  res.json(attempt);
});
