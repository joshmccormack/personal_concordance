const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Get all topics for a specific user
const getUserTopics = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10, search = '' } = req.query;
    console.log('DEBUG getUserTopics - userId:', userId, 'page:', page, 'limit:', limit);

    // Validate user exists
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });
    if (!user) {
      console.log('DEBUG getUserTopics - user not found:', userId);
      return res.status(404).json({ message: 'User not found' });
    }

    // Build query
    const query = { userId };
    let includeSearch = {};
    
    if (search) {
      includeSearch = {
        topic: {
          where: {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } }
            ]
          }
        }
      };
    }

    // Get user topics with pagination
    const userTopics = await prisma.userTopic.findMany({
      where: query,
      include: {
        topic: true
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: parseInt(limit),
      ...includeSearch
    });

    // Get total count for pagination
    const total = await prisma.userTopic.count({
      where: query,
      ...includeSearch
    });

    console.log('DEBUG getUserTopics - returning userTopics count:', userTopics.length);
    console.log('DEBUG getUserTopics - first topic (if any):', userTopics[0]);
    
    res.status(200).json({
      success: true,
      data: userTopics,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('DEBUG getUserTopics - error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get a specific user topic relationship
const getUserTopic = async (req, res, next) => {
  try {
    const { userId, topicId } = req.params;

    const userTopic = await prisma.userTopic.findFirst({
      where: { userId, topicId },
      include: {
        topic: true,
        user: true
      }
    });

    if (!userTopic) {
      return res.status(404).json({ message: 'User topic relationship not found' });
    }

    res.status(200).json({
      success: true,
      data: userTopic
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create a new user topic relationship
const createUserTopic = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { topicId, isPublic = false, isShared = false } = req.body;

    // Validate user exists
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Validate topic exists
    const topic = await prisma.topic.findUnique({
      where: { id: topicId }
    });
    if (!topic) {
      return res.status(404).json({ message: 'Topic not found' });
    }

    // Check if relationship already exists
    const existingUserTopic = await prisma.userTopic.findFirst({
      where: { userId, topicId }
    });
    if (existingUserTopic) {
      return res.status(400).json({ message: 'User already has this topic' });
    }

    // Create new user topic relationship
    const userTopic = await prisma.userTopic.create({
      data: {
        userId,
        topicId,
        isPublic,
        isShared
      }
    });

    res.status(201).json({
      success: true,
      data: userTopic
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update user topic relationship
const updateUserTopic = async (req, res, next) => {
  try {
    const { userId, topicId } = req.params;
    const { isPublic, isShared } = req.body;

    const userTopic = await prisma.userTopic.findFirst({
      where: { userId, topicId }
    });

    if (!userTopic) {
      return res.status(404).json({ message: 'User topic relationship not found' });
    }

    // Update fields if provided
    const updateData = {};
    if (isPublic !== undefined) {
      updateData.isPublic = isPublic;
    }
    if (isShared !== undefined) {
      updateData.isShared = isShared;
    }
    updateData.updatedAt = new Date();

    const updatedUserTopic = await prisma.userTopic.update({
      where: { id: userTopic.id },
      data: updateData
    });

    res.status(200).json({
      success: true,
      data: updatedUserTopic
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete user topic relationship
const deleteUserTopic = async (req, res, next) => {
  try {
    const { userId, topicId } = req.params;

    const userTopic = await prisma.userTopic.findFirst({
      where: { userId, topicId }
    });

    if (!userTopic) {
      return res.status(404).json({ message: 'User topic relationship not found' });
    }

    await prisma.userTopic.delete({
      where: { id: userTopic.id }
    });

    res.status(200).json({
      success: true,
      message: 'User topic relationship deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get public topics from other users
const getPublicTopics = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;

    // Build query for public topics
    const query = { isPublic: true };
    let includeSearch = {};

    if (search) {
      includeSearch = {
        topic: {
          where: {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } }
            ]
          }
        }
      };
    }

    // Get public user topics with pagination
    const userTopics = await prisma.userTopic.findMany({
      where: query,
      include: {
        topic: true,
        user: {
          select: { username: true, email: true }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: parseInt(limit),
      ...includeSearch
    });

    // Get total count for pagination
    const total = await prisma.userTopic.count({
      where: query,
      ...includeSearch
    });

    res.status(200).json({
      success: true,
      data: userTopics,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Copy a topic from another user to current user
const copyUserTopic = async (req, res, next) => {
  try {
    const { topicId } = req.params;
    const currentUserId = req.user.id;
    const { copyPassages = false } = req.body;

    // Find the original user topic relationship
    const originalUserTopic = await prisma.userTopic.findFirst({
      where: { topicId, isPublic: true },
      include: { topic: true }
    });

    if (!originalUserTopic) {
      return res.status(404).json({ message: 'Public topic not found' });
    }

    // Check if current user already has this topic
    const existingUserTopic = await prisma.userTopic.findFirst({
      where: {
        userId: currentUserId,
        topicId
      }
    });

    if (existingUserTopic) {
      return res.status(400).json({ message: 'You already have this topic' });
    }

    // Create new user topic relationship for current user
    const newUserTopic = await prisma.userTopic.create({
      data: {
        userId: currentUserId,
        topicId: originalUserTopic.topicId,
        isPublic: false, // Default to private when copying
        isShared: false
      }
    });

    res.status(201).json({
      success: true,
      data: newUserTopic,
      message: 'Topic copied to your concordance successfully'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getUserTopics,
  getUserTopic,
  createUserTopic,
  updateUserTopic,
  deleteUserTopic,
  getPublicTopics,
  copyUserTopic
};
