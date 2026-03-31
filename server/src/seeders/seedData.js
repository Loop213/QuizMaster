import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from '../config/db.js';
import Attempt from '../models/Attempt.js';
import GateAttempt from '../models/GateAttempt.js';
import GateQuestion from '../models/GateQuestion.js';
import GateQuiz from '../models/GateQuiz.js';
import Question from '../models/Question.js';
import Quiz from '../models/Quiz.js';
import User from '../models/User.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const gatePyqDataPath = path.join(__dirname, 'gatePyqData.json');
const gatePyqData = JSON.parse(fs.readFileSync(gatePyqDataPath, 'utf-8'));

const seedData = async () => {
  await connectDB();

  await Attempt.deleteMany();
  await GateAttempt.deleteMany();
  await GateQuestion.deleteMany();
  await GateQuiz.deleteMany();
  await Question.deleteMany();
  await Quiz.deleteMany();
  await User.deleteMany();

  const [adminUser, normalUser] = await User.create([
    {
      name: 'Admin User',
      email: 'admin@quizmaster.com',
      password: 'Admin123!',
      role: 'admin',
    },
    {
      name: 'Demo User',
      email: 'user@quizmaster.com',
      password: 'User123!',
      role: 'user',
    },
  ]);

  const quizzes = await Quiz.create([
    {
      title: 'JavaScript Fundamentals',
      description: 'Test your understanding of modern JavaScript basics, scope, and array methods.',
      timeLimit: 10,
      category: 'Programming',
      difficulty: 'Beginner',
      isPublished: true,
      createdBy: adminUser._id,
    },
    {
      title: 'MERN Stack Essentials',
      description: 'A fast challenge covering MongoDB, Express, React, and Node.js concepts.',
      timeLimit: 12,
      category: 'Web Development',
      difficulty: 'Intermediate',
      isPublished: true,
      createdBy: adminUser._id,
    },
  ]);

  await Question.create([
    {
      quizId: quizzes[0]._id,
      question: 'Which keyword declares a block-scoped variable?',
      options: ['var', 'let', 'function', 'constantly'],
      correctAnswer: 'let',
      order: 1,
    },
    {
      quizId: quizzes[0]._id,
      question: 'Which array method creates a new array with transformed values?',
      options: ['forEach', 'find', 'map', 'some'],
      correctAnswer: 'map',
      order: 2,
    },
    {
      quizId: quizzes[0]._id,
      question: 'What will typeof [] return in JavaScript?',
      options: ['array', 'object', 'list', 'undefined'],
      correctAnswer: 'object',
      order: 3,
    },
    {
      quizId: quizzes[1]._id,
      question: 'Which library is commonly used in Node.js to build APIs in MERN apps?',
      options: ['Flask', 'Express', 'Laravel', 'Spring'],
      correctAnswer: 'Express',
      order: 1,
    },
    {
      quizId: quizzes[1]._id,
      question: 'Which hook is used for state in React functional components?',
      options: ['useNode', 'useRoute', 'useState', 'useStore'],
      correctAnswer: 'useState',
      order: 2,
    },
    {
      quizId: quizzes[1]._id,
      question: 'MongoDB stores data primarily as:',
      options: ['Rows', 'Documents', 'Tables', 'Functions'],
      correctAnswer: 'Documents',
      order: 3,
    },
  ]);

  for (const gateQuizEntry of gatePyqData) {
    const gateQuiz = await GateQuiz.create({
      title: gateQuizEntry.title,
      year: gateQuizEntry.year,
      subject: gateQuizEntry.subject,
      timeLimit: gateQuizEntry.timeLimit,
      difficulty: gateQuizEntry.difficulty,
      description: gateQuizEntry.description,
      isPublished: true,
    });

    await GateQuestion.insertMany(
      gateQuizEntry.questions.map((question) => ({
        quizId: gateQuiz._id,
        question: question.question,
        options: question.options,
        correctAnswer: question.correctAnswer,
        explanation: question.explanation,
        difficulty: question.difficulty,
        order: question.order,
      }))
    );
  }

  console.log('Seed data created successfully');
  console.log('Admin login: admin@quizmaster.com / Admin123!');
  console.log('User login: user@quizmaster.com / User123!');
  console.log('GATE PYQ quizzes created:', gatePyqData.length);
  process.exit(0);
};

seedData().catch((error) => {
  console.error(`Seed error: ${error.message}`);
  process.exit(1);
});
