import asyncHandler from 'express-async-handler';
import Attempt from '../models/Attempt.js';
import User from '../models/User.js';

export const getUserHistory = asyncHandler(async (req, res) => {
  const attempts = await Attempt.find({ userId: req.user._id })
    .sort({ submittedAt: -1 })
    .populate('quizId', 'title category difficulty');

  const totalAttempts = attempts.length;
  const averageScore = totalAttempts
    ? Number((attempts.reduce((sum, attempt) => sum + attempt.percentage, 0) / totalAttempts).toFixed(2))
    : 0;
  const bestScore = totalAttempts ? Math.max(...attempts.map((attempt) => attempt.percentage)) : 0;

  res.json({
    stats: {
      totalAttempts,
      averageScore,
      bestScore,
    },
    attempts,
  });
});

export const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  res.json(user);
});

export const updateUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const { name, email, profileImage } = req.body;

  if (email && email !== user.email) {
    const existingUser = await User.findOne({ email });
    if (existingUser && String(existingUser._id) !== String(user._id)) {
      res.status(400);
      throw new Error('Email is already in use');
    }
  }

  user.name = name?.trim() || user.name;
  user.email = email?.trim().toLowerCase() || user.email;
  user.profileImage = typeof profileImage === 'string' ? profileImage : user.profileImage;

  const updatedUser = await user.save();

  res.json({
    _id: updatedUser._id,
    name: updatedUser.name,
    email: updatedUser.email,
    role: updatedUser.role,
    profileImage: updatedUser.profileImage,
  });
});
