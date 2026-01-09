// Basic topic controller stub
const asyncHandler = require('express-async-handler');

const createTopic = asyncHandler(async (req, res) => {
  res.status(501).json({ message: 'Create topic functionality not yet implemented' });
});

const getTopicById = asyncHandler(async (req, res) => {
  res.status(501).json({ message: 'Get topic by ID functionality not yet implemented' });
});

const updateTopic = asyncHandler(async (req, res) => {
  res.status(501).json({ message: 'Update topic functionality not yet implemented' });
});

const deleteTopic = asyncHandler(async (req, res) => {
  res.status(501).json({ message: 'Delete topic functionality not yet implemented' });
});

const getTopicPassages = asyncHandler(async (req, res) => {
  res.status(501).json({ message: 'Get topic passages functionality not yet implemented' });
});

const copyTopicToUser = asyncHandler(async (req, res) => {
  const { topicId } = req.params;
  const { includePassages = false } = req.body;
  const currentUserId = req.user.id;

  // Find the original topic with its owner
  const originalTopic = await Topic.findByPk(topicId, {
    include: [
      {
        model: User,
        as: 'owner',
        attributes: ['id', 'username']
      }
    ]
  });

  if (!originalTopic) {
    return res.status(404).json({ message: 'Topic not found' });
  }

  // Check if the topic is shared or belongs to the current user
  if (originalTopic.owner.id !== currentUserId && !originalTopic.isShared) {
    return res.status(403).json({ message: 'Topic is not shared and does not belong to you' });
  }

  // Create a new topic for the current user
  const newTopic = await Topic.create({
    name: originalTopic.name,
    description: originalTopic.description,
    isShared: false, // Default to private when copying
    userId: currentUserId
  });

  // If includePassages is true, copy the associated passages
  if (includePassages) {
    const topicPassages = await UserPassage.findAll({
      where: {
        topicId: originalTopic.id
      },
      include: [
        {
          model: Passage,
          as: 'passage'
        }
      ]
    });

    // Copy each passage association to the new topic
    for (const topicPassage of topicPassages) {
      await UserPassage.create({
        userId: currentUserId,
        passageId: topicPassage.passage.id,
        topicId: newTopic.id,
        notes: topicPassage.notes,
        isShared: false, // Default to private when copying
        originalUserId: topicPassage.userId // Track the original owner
      });
    }
  }

  res.status(201).json({
    message: 'Topic copied successfully',
    topic: newTopic,
    originalTopicOwner: originalTopic.owner.username
  });
});

module.exports = {
  createTopic,
  getTopicById,
  updateTopic,
  deleteTopic,
  getTopicPassages,
  copyTopicToUser
};