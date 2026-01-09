const User = require('../models/User');
const Passage = require('../models/Passage');
const Topic = require('../models/Topic');
const UserPassage = require('../models/UserPassage');
const asyncHandler = require('express-async-handler');

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Public
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  
  res.json(user);
});

// @desc    Get user profile
// @route   GET /api/users/:id/profile
// @access  Public
const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  
  // Get basic stats
  const passageCount = await UserPassage.countDocuments({ user: user._id });
  const topicCount = await Topic.countDocuments({ createdBy: user._id });
  
  res.json({
    user,
    stats: {
      passageCount,
      topicCount
    }
  });
});

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private
const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  
  // Check if user is updating their own profile
  if (user._id.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to update this user');
  }
  
  // Update user fields
  user.username = req.body.username || user.username;
  user.email = req.body.email || user.email;
  user.name = req.body.name || user.name;
  user.bio = req.body.bio || user.bio;
  
  // Update privacy settings if provided
  if (req.body.privacySettings) {
    user.privacySettings = {
      ...user.privacySettings,
      ...req.body.privacySettings
    };
  }
  
  // Update notification settings if provided
  if (req.body.notificationSettings) {
    user.notificationSettings = {
      ...user.notificationSettings,
      ...req.body.notificationSettings
    };
  }
  
  const updatedUser = await user.save();
  
  res.json({
    _id: updatedUser._id,
    username: updatedUser.username,
    email: updatedUser.email,
    name: updatedUser.name,
    bio: updatedUser.bio,
    privacySettings: updatedUser.privacySettings,
    notificationSettings: updatedUser.notificationSettings
  });
});

// @desc    Get user's saved passages
// @route   GET /api/users/:id/passages
// @access  Public
const getUserPassages = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  
  const user = await User.findById(req.params.id);
  
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  
  // Check privacy settings
  if (!user.privacySettings.sharePassages && user._id.toString() !== req.user?._id.toString()) {
    res.status(403);
    throw new Error('This user has disabled passage sharing');
  }
  
  const userPassages = await UserPassage.find({ user: user._id })
    .populate('passage')
    .populate('topics')
    .sort({ savedAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .exec();
  
  const count = await UserPassage.countDocuments({ user: user._id });
  
  res.json({
    userPassages,
    totalPages: Math.ceil(count / limit),
    currentPage: page
  });
});

// @desc    Get user's topics
// @route   GET /api/users/:id/topics
// @access  Public
const getUserTopics = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  
  const user = await User.findById(req.params.id);
  
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  
  // Check privacy settings
  if (!user.privacySettings.shareTopics && user._id.toString() !== req.user?._id.toString()) {
    res.status(403);
    throw new Error('This user has disabled topic sharing');
  }
  
  const topics = await Topic.find({ createdBy: user._id })
    .populate('passages')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .exec();
  
  const count = await Topic.countDocuments({ createdBy: user._id });
  
  res.json({
    topics,
    totalPages: Math.ceil(count / limit),
    currentPage: page
  });
});

module.exports = {
  getUserById,
  getUserProfile,
  updateUser,
  getUserPassages,
  getUserTopics
};