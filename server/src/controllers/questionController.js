import asyncHandler from 'express-async-handler';
import Question from '../models/Question.js';
import Quiz from '../models/Quiz.js';

const validateQuestionPayload = ({ question, options, correctAnswer }) => {
  if (!question || !Array.isArray(options) || options.length < 2 || !correctAnswer) {
    return false;
  }

  return options.includes(correctAnswer);
};

export const addQuestion = asyncHandler(async (req, res) => {
  const { quizId } = req.params;
  const payload = req.body;

  const quiz = await Quiz.findById(quizId);
  if (!quiz) {
    res.status(404);
    throw new Error('Quiz not found');
  }

  if (!validateQuestionPayload(payload)) {
    res.status(400);
    throw new Error('Question must include valid options and correct answer');
  }

  const question = await Question.create({
    quizId,
    question: payload.question,
    options: payload.options,
    correctAnswer: payload.correctAnswer,
    order: payload.order || 0,
  });

  res.status(201).json(question);
});

export const updateQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findById(req.params.id);

  if (!question) {
    res.status(404);
    throw new Error('Question not found');
  }

  const nextValue = {
    question: req.body.question ?? question.question,
    options: req.body.options ?? question.options,
    correctAnswer: req.body.correctAnswer ?? question.correctAnswer,
  };

  if (!validateQuestionPayload(nextValue)) {
    res.status(400);
    throw new Error('Correct answer must match one of the options');
  }

  Object.assign(question, req.body);
  const updatedQuestion = await question.save();
  res.json(updatedQuestion);
});

export const deleteQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findById(req.params.id);

  if (!question) {
    res.status(404);
    throw new Error('Question not found');
  }

  await question.deleteOne();
  res.json({ message: 'Question deleted successfully' });
});
