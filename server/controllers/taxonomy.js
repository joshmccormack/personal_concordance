const User = require('../models/User');
const Topic = require('../models/Topic');
const Passage = require('../models/Passage');
const UserPassage = require('../models/UserPassage');
const UserTopic = require('../models/UserTopic');

// Get a user's complete taxonomy (topics and passages)
exports.getUserTaxonomy = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user.id;

    // Check if the user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check privacy settings - if user has sharing off, only allow current user to view
    if (!user.sharingEnabled && userId !== currentUserId) {
      return res.status(403).json({ message: 'This user has disabled sharing' });
    }

    // Get all topics for this user
    const userTopics = await UserTopic.find({ userId, sharingEnabled: true })
      .populate('topicId')
      .lean();

    // Get all passages for this user
    const userPassages = await UserPassage.find({ userId, sharingEnabled: true })
      .populate('passageId')
      .populate('topicId')
      .lean();

    res.json({
      userId: user._id,
      username: user.username,
      topics: userTopics.map(ut => ({
        topicId: ut.topicId._id,
        name: ut.topicId.name,
        description: ut.topicId.description,
        sharingEnabled: ut.sharingEnabled,
        createdAt: ut.createdAt
      })),
      passages: userPassages.map(up => ({
        passageId: up.passageId._id,
        reference: up.passageId.reference,
        text: up.passageId.text,
        notes: up.notes,
        topics: up.topicId ? [{
          topicId: up.topicId._id,
          name: up.topicId.name
        }] : [],
        sharingEnabled: up.sharingEnabled,
        createdAt: up.createdAt
      }))
    });
  } catch (error) {
    console.error('Error getting user taxonomy:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get all passages for a specific topic in a user's taxonomy
exports.getUserPassagesByTopic = async (req, res) => {
  try {
    const { userId, topicId } = req.params;
    const currentUserId = req.user.id;

    // Check if the user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if the topic exists and belongs to the user
    const userTopic = await UserTopic.findOne({ userId, topicId });
    if (!userTopic) {
      return res.status(404).json({ message: 'Topic not found for this user' });
    }

    // Check privacy settings
    if (!user.sharingEnabled || !userTopic.sharingEnabled) {
      if (userId !== currentUserId) {
        return res.status(403).json({ message: 'This topic is not shared' });
      }
    }

    // Get all passages for this topic
    const userPassages = await UserPassage.find({ userId, topicId, sharingEnabled: true })
      .populate('passageId')
      .lean();

    res.json({
      topic: {
        topicId: userTopic.topicId._id,
        name: userTopic.topicId.name,
        description: userTopic.topicId.description
      },
      passages: userPassages.map(up => ({
        passageId: up.passageId._id,
        reference: up.passageId.reference,
        text: up.passageId.text,
        notes: up.notes,
        sharingEnabled: up.sharingEnabled,
        createdAt: up.createdAt
      }))
    });
  } catch (error) {
    console.error('Error getting user passages by topic:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Copy a topic from another user to current user's taxonomy
exports.copyUserTopic = async (req, res) => {
  try {
    const { userId, topicId } = req.params;
    const currentUserId = req.user.id;
    const { copyPassages = false } = req.body;

    if (userId === currentUserId) {
      return res.status(400).json({ message: 'Cannot copy from yourself' });
    }

    // Check if the source user exists
    const sourceUser = await User.findById(userId);
    if (!sourceUser) {
      return res.status(404).json({ message: 'Source user not found' });
    }

    // Check if the topic exists and belongs to the source user
    const sourceUserTopic = await UserTopic.findOne({ userId, topicId })
      .populate('topicId');
    if (!sourceUserTopic) {
      return res.status(404).json({ message: 'Topic not found for source user' });
    }

    // Check privacy settings
    if (!sourceUser.sharingEnabled || !sourceUserTopic.sharingEnabled) {
      return res.status(403).json({ message: 'This topic is not shared' });
    }

    // Check if current user already has this topic
    const existingTopic = await Topic.findOne({ 
      userId: currentUserId, 
      name: sourceUserTopic.topicId.name 
    });

    let newTopicId;
    if (existingTopic) {
      newTopicId = existingTopic._id;
    } else {
      // Create a new topic for the current user
      const newTopic = new Topic({
        name: sourceUserTopic.topicId.name,
        description: sourceUserTopic.topicId.description,
        userId: currentUserId
      });
      await newTopic.save();
      newTopicId = newTopic._id;
    }

    // Create UserTopic entry
    const newUserTopic = new UserTopic({
      userId: currentUserId,
      topicId: newTopicId,
      sharingEnabled: false // Default to private when copying
    });
    await newUserTopic.save();

    // If requested, copy associated passages
    if (copyPassages) {
      const sourcePassages = await UserPassage.find({ 
        userId, 
        topicId, 
        sharingEnabled: true 
      }).populate('passageId');

      for (const sourcePassage of sourcePassages) {
        // Check if current user already has this passage
        const existingUserPassage = await UserPassage.findOne({
          userId: currentUserId,
          passageId: sourcePassage.passageId._id
        });

        if (!existingUserPassage) {
          // Create a new user passage
          const newUserPassage = new UserPassage({
            userId: currentUserId,
            passageId: sourcePassage.passageId._id,
            topicId: newTopicId,
            notes: `Copied from ${sourceUser.username}: ${sourcePassage.notes || ''}`,
            sharingEnabled: false,
            attributedTo: userId
          });
          await newUserPassage.save();
        }
      }
    }

    res.json({
      message: 'Topic copied successfully',
      topicId: newTopicId,
      passagesCopied: copyPassages ? sourcePassages.length : 0
    });
  } catch (error) {
    console.error('Error copying user topic:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Copy a passage from another user to current user's passages
exports.copyUserPassage = async (req, res) => {
  try {
    const { userId, passageId } = req.params;
    const currentUserId = req.user.id;

    if (userId === currentUserId) {
      return res.status(400).json({ message: 'Cannot copy from yourself' });
    }

    // Check if the source user exists
    const sourceUser = await User.findById(userId);
    if (!sourceUser) {
      return res.status(404).json({ message: 'Source user not found' });
    }

    // Check if the passage exists and belongs to the source user
    const sourceUserPassage = await UserPassage.findOne({ userId, passageId })
      .populate('passageId')
      .populate('topicId');
    if (!sourceUserPassage) {
      return res.status(404).json({ message: 'Passage not found for source user' });
    }

    // Check privacy settings
    if (!sourceUser.sharingEnabled || !sourceUserPassage.sharingEnabled) {
      return res.status(403).json({ message: 'This passage is not shared' });
    }

    // Check if current user already has this passage
    const existingUserPassage = await UserPassage.findOne({
      userId: currentUserId,
      passageId: sourceUserPassage.passageId._id
    });

    if (existingUserPassage) {
      return res.status(409).json({ message: 'You already have this passage saved' });
    }

    // Create a new user passage
    const newUserPassage = new UserPassage({
      userId: currentUserId,
      passageId: sourceUserPassage.passageId._id,
      topicId: sourceUserPassage.topicId?._id,
      notes: `Copied from ${sourceUser.username}: ${sourceUserPassage.notes || ''}`,
      sharingEnabled: false,
      attributedTo: userId
    });
    await newUserPassage.save();

    res.json({
      message: 'Passage copied successfully',
      passageId: newUserPassage._id
    });
  } catch (error) {
    console.error('Error copying user passage:', error);
    res.status(500).json({ message: 'Server error' });
  }
};