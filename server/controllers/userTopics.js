const UserTopic = require('../models/UserTopic');
const Topic = require('../models/Topic');
const User = require('../models/User');
const ErrorHandler = require('../utils/errorHandler');

// Get all topics for a specific user
const getUserTopics = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10, search = '' } = req.query;

    // Validate user exists
    const user = await User.findById(userId);
    if (!user) {
      return next(new ErrorHandler('User not found', 404));
    }

    // Build query
    const query = { user: userId };
    if (search) {
      const topics = await Topic.find({
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ]
      });
      const topicIds = topics.map(topic => topic._id);
      query.topic = { $in: topicIds };
    }

    // Get user topics with pagination
    const userTopics = await UserTopic.find(query)
      .populate('topic')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    // Get total count for pagination
    const total = await UserTopic.countDocuments(query);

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
    next(new ErrorHandler(error.message, 500));
  }
};

// Get a specific user topic relationship
const getUserTopic = async (req, res, next) => {
  try {
    const { userId, topicId } = req.params;

    const userTopic = await UserTopic.findOne({ user: userId, topic: topicId })
      .populate('topic')
      .populate('user');

    if (!userTopic) {
      return next(new ErrorHandler('User topic relationship not found', 404));
    }

    res.status(200).json({
      success: true,
      data: userTopic
    });
  } catch (error) {
    next(new ErrorHandler(error.message, 500));
  }
};

// Create a new user topic relationship
const createUserTopic = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { topicId, isPublic = false, isShared = false } = req.body;

    // Validate user exists
    const user = await User.findById(userId);
    if (!user) {
      return next(new ErrorHandler('User not found', 404));
    }

    // Validate topic exists
    const topic = await Topic.findById(topicId);
    if (!topic) {
      return next(new ErrorHandler('Topic not found', 404));
    }

    // Check if relationship already exists
    const existingUserTopic = await UserTopic.findOne({ user: userId, topic: topicId });
    if (existingUserTopic) {
      return next(new ErrorHandler('User already has this topic', 400));
    }

    // Create new user topic relationship
    const userTopic = new UserTopic({
      user: userId,
      topic: topicId,
      isPublic,
      isShared
    });

    await userTopic.save();

    res.status(201).json({
      success: true,
      data: userTopic
    });
  } catch (error) {
    next(new ErrorHandler(error.message, 500));
  }
};

// Update user topic relationship
const updateUserTopic = async (req, res, next) => {
  try {
    const { userId, topicId } = req.params;
    const { isPublic, isShared } = req.body;

    const userTopic = await UserTopic.findOne({ user: userId, topic: topicId });

    if (!userTopic) {
      return next(new ErrorHandler('User topic relationship not found', 404));
    }

    // Update fields if provided
    if (isPublic !== undefined) {
      userTopic.isPublic = isPublic;
    }
    if (isShared !== undefined) {
      userTopic.isShared = isShared;
    }

    await userTopic.save();

    res.status(200).json({
      success: true,
      data: userTopic
    });
  } catch (error) {
    next(new ErrorHandler(error.message, 500));
  }
};

// Delete user topic relationship
const deleteUserTopic = async (req, res, next) => {
  try {
    const { userId, topicId } = req.params;

    const userTopic = await UserTopic.findOneAndDelete({ user: userId, topic: topicId });

    if (!userTopic) {
      return next(new ErrorHandler('User topic relationship not found', 404));
    }

    res.status(200).json({
      success: true,
      message: 'User topic relationship deleted successfully'
    });
  } catch (error) {
    next(new ErrorHandler(error.message, 500));
  }
};

// Get public topics from other users
const getPublicTopics = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;

    // Build query for public topics
    const query = { isPublic: true };

    if (search) {
      const topics = await Topic.find({
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ]
      });
      const topicIds = topics.map(topic => topic._id);
      query.topic = { $in: topicIds };
    }

    // Get public user topics with pagination
    const userTopics = await UserTopic.find(query)
      .populate('topic')
      .populate('user', 'username email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    // Get total count for pagination
    const total = await UserTopic.countDocuments(query);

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
    next(new ErrorHandler(error.message, 500));
  }
};

// Copy a topic from another user to current user
const copyUserTopic = async (req, res, next) => {
  try {
    const { topicId } = req.params;
    const currentUserId = req.user.id;
    const { copyPassages = false } = req.body;

    // Find the original user topic relationship
    const originalUserTopic = await UserTopic.findOne({ topic: topicId, isPublic: true })
      .populate('topic');

    if (!originalUserTopic) {
      return next(new ErrorHandler('Public topic not found', 404));
    }

    // Check if current user already has this topic
    const existingUserTopic = await UserTopic.findOne({
      user: currentUserId,
      topic: topicId
    });

    if (existingUserTopic) {
      return next(new ErrorHandler('You already have this topic', 400));
    }

    // Create new user topic relationship for current user
    const newUserTopic = new UserTopic({
      user: currentUserId,
      topic: originalUserTopic.topic._id,
      isPublic: false, // Default to private when copying
      isShared: false
    });

    await newUserTopic.save();

    // If requested, copy passages associated with this topic
    if (copyPassages) {
      // This would be handled by a separate service or controller
      // For now, we'll just return the new user topic
    }

    res.status(201).json({
      success: true,
      data: newUserTopic,
      message: 'Topic copied to your concordance successfully'
    });
  } catch (error) {
    next(new ErrorHandler(error.message, 500));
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