const { PrismaClient } = require('@prisma/client');
const asyncHandler = require('express-async-handler');

const prisma = new PrismaClient();

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Public
const getUserById = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.params.id },
    select: {
      id: true,
      username: true,
      email: true,
      name: true,
      bio: true,
      profilePicture: true,
      createdAt: true,
      sharePassages: true,
      shareTopics: true,
      shareProfile: true
    }
  });
  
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
  const user = await prisma.user.findUnique({
    where: { id: req.params.id },
    select: {
      id: true,
      username: true,
      email: true,
      name: true,
      bio: true,
      profilePicture: true,
      createdAt: true,
      sharePassages: true,
      shareTopics: true,
      shareProfile: true
    }
  });
  
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  
  // Get basic stats
  const passageCount = await prisma.userPassage.count({
    where: { userId: user.id }
  });
  const topicCount = await prisma.topic.count({
    where: { createdBy: user.id }
  });
  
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
  const user = await prisma.user.findUnique({
    where: { id: req.params.id }
  });
  
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  
  // Check if user is updating their own profile
  if (user.id !== req.user.id) {
    res.status(403);
    throw new Error('Not authorized to update this user');
  }
  
  // Update user
  const updatedUser = await prisma.user.update({
    where: { id: req.params.id },
    data: {
      username: req.body.username || user.username,
      email: req.body.email || user.email,
      name: req.body.name !== undefined ? req.body.name : user.name,
      bio: req.body.bio !== undefined ? req.body.bio : user.bio,
      sharePassages: req.body.privacySettings?.sharePassages ?? user.sharePassages,
      shareTopics: req.body.privacySettings?.shareTopics ?? user.shareTopics,
      shareProfile: req.body.privacySettings?.shareProfile ?? user.shareProfile,
      emailNotifications: req.body.notificationSettings?.emailNotifications ?? user.emailNotifications,
      passageSharedNotify: req.body.notificationSettings?.passageShared ?? user.passageSharedNotify,
      topicCopiedNotify: req.body.notificationSettings?.topicCopied ?? user.topicCopiedNotify
    },
    select: {
      id: true,
      username: true,
      email: true,
      name: true,
      bio: true,
      sharePassages: true,
      shareTopics: true,
      shareProfile: true,
      emailNotifications: true,
      passageSharedNotify: true,
      topicCopiedNotify: true
    }
  });
  
  res.json(updatedUser);
});

// @desc    Get user's saved passages
// @route   GET /api/users/:id/passages
// @access  Public
const getUserPassages = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  
  const user = await prisma.user.findUnique({
    where: { id: req.params.id }
  });
  
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  
  // Check privacy settings
  if (!user.sharePassages && user.id !== req.user?.id) {
    res.status(403);
    throw new Error('This user has disabled passage sharing');
  }
  
  const userPassages = await prisma.userPassage.findMany({
    where: { userId: user.id },
    include: {
      passage: true,
      topics: {
        include: {
          topic: true
        }
      }
    },
    orderBy: { savedAt: 'desc' },
    skip: (parseInt(page) - 1) * parseInt(limit),
    take: parseInt(limit)
  });
  
  const count = await prisma.userPassage.count({
    where: { userId: user.id }
  });
  
  // Transform topics to match expected format
  const transformedPassages = userPassages.map(up => ({
    ...up,
    topics: up.topics.map(t => t.topic)
  }));
  
  res.json({
    userPassages: transformedPassages,
    totalPages: Math.ceil(count / parseInt(limit)),
    currentPage: parseInt(page)
  });
});

// @desc    Get user's topics
// @route   GET /api/users/:id/topics
// @access  Public
const getUserTopics = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  
  console.log('DEBUG getUserTopics params:', req.params);
  console.log('DEBUG getUserTopics user from req:', req.user?.id);
  
  const userId = req.params.userId || req.params.id;
  
  const user = await prisma.user.findUnique({
    where: { id: userId }
  });
  
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  
  console.log('DEBUG getUserTopics found user:', user);
  
  // Check privacy settings
  if (!user.shareTopics && user.id !== req.user?.id) {
    res.status(403);
    throw new Error('This user has disabled topic sharing');
  }
  
  const topics = await prisma.topic.findMany({
    where: { createdBy: user.id },
    include: {
      passages: {
        include: {
          passage: true
        }
      }
    },
    orderBy: { createdAt: 'desc' },
    skip: (parseInt(page) - 1) * parseInt(limit),
    take: parseInt(limit)
  });
  
  const count = await prisma.topic.count({
    where: { createdBy: user.id }
  });
  
  // Transform passages to match expected format
  const transformedTopics = topics.map(t => ({
    ...t,
    passages: t.passages.map(p => p.passage)
  }));
  
  res.json({
    topics: transformedTopics,
    totalPages: Math.ceil(count / parseInt(limit)),
    currentPage: parseInt(page)
  });
});

module.exports = {
  getUserById,
  getUserProfile,
  updateUser,
  getUserPassages,
  getUserTopics
};