const UserTopic = require('../models/UserTopic');
const Topic = require('../models/Topic');
const UserPassage = require('../models/UserPassage');
const User = require('../models/User');
const errorHandler = require('../utils/errorHandler');

const userTopicsController = {
  // Get all topics for a specific user
  async getUserTopics(req, res) {
    try {
      const { userId } = req.params;
      const userTopics = await UserTopic.findAll({
        where: { userId },
        include: [
          {
            model: Topic,
            as: 'topic'
          }
        ]
      });
      res.json(userTopics);
    } catch (error) {
      errorHandler.handleError(res, error, 'Failed to get user topics');
    }
  },

  // Get a specific topic for a user
  async getUserTopic(req, res) {
    try {
      const { userId, topicId } = req.params;
      const userTopic = await UserTopic.findOne({
        where: { userId, topicId },
        include: [
          {
            model: Topic,
            as: 'topic'
          },
          {
            model: UserPassage,
            as: 'userPassages',
            include: [
              {
                model: User,
                as: 'user'
              }
            ]
          }
        ]
      });
      
      if (!userTopic) {
        return res.status(404).json({ error: 'User topic not found' });
      }
      
      res.json(userTopic);
    } catch (error) {
      errorHandler.handleError(res, error, 'Failed to get user topic');
    }
  },

  // Create or update a user topic
  async upsertUserTopic(req, res) {
    try {
      const { userId, topicId } = req.params;
      const { name, description, isShared, isPublic } = req.body;
      
      let topic;
      if (topicId) {
        // Update existing topic
        topic = await Topic.findByPk(topicId);
        if (!topic) {
          return res.status(404).json({ error: 'Topic not found' });
        }
        await topic.update({ name, description });
      } else {
        // Create new topic
        topic = await Topic.create({ name, description });
      }
      
      // Create or update user topic relationship
      const [userTopic, created] = await UserTopic.findOrCreate({
        where: { userId, topicId: topic.id },
        defaults: { isShared, isPublic }
      });
      
      if (!created) {
        await userTopic.update({ isShared, isPublic });
      }
      
      res.status(created ? 201 : 200).json(userTopic);
    } catch (error) {
      errorHandler.handleError(res, error, 'Failed to upsert user topic');
    }
  },

  // Update sharing status for a user topic
  async updateUserTopicSharing(req, res) {
    try {
      const { userId, topicId } = req.params;
      const { isShared, isPublic } = req.body;
      
      const userTopic = await UserTopic.findOne({ where: { userId, topicId } });
      if (!userTopic) {
        return res.status(404).json({ error: 'User topic not found' });
      }
      
      await userTopic.update({ isShared, isPublic });
      res.json(userTopic);
    } catch (error) {
      errorHandler.handleError(res, error, 'Failed to update user topic sharing');
    }
  },

  // Delete a user topic
  async deleteUserTopic(req, res) {
    try {
      const { userId, topicId } = req.params;
      
      const userTopic = await UserTopic.findOne({ where: { userId, topicId } });
      if (!userTopic) {
        return res.status(404).json({ error: 'User topic not found' });
      }
      
      await userTopic.destroy();
      res.status(204).send();
    } catch (error) {
      errorHandler.handleError(res, error, 'Failed to delete user topic');
    }
  },

  // Get shared topics from other users
  async getSharedTopicsFromOthers(req, res) {
    try {
      const { userId } = req.params;
      
      const sharedTopics = await UserTopic.findAll({
        where: { 
          userId: { [Op.ne]: userId },
          isShared: true
        },
        include: [
          {
            model: Topic,
            as: 'topic'
          },
          {
            model: User,
            as: 'user'
          }
        ]
      });
      
      res.json(sharedTopics);
    } catch (error) {
      errorHandler.handleError(res, error, 'Failed to get shared topics from others');
    }
  },

  // Copy a topic from another user
  async copyTopicFromUser(req, res) {
    try {
      const { userId, topicId } = req.params;
      const { copyPassages = false } = req.body;
      
      // Get the source user topic
      const sourceUserTopic = await UserTopic.findOne({
        where: { topicId },
        include: [
          {
            model: Topic,
            as: 'topic'
          },
          {
            model: UserPassage,
            as: 'userPassages',
            include: [
              {
                model: User,
                as: 'user'
              }
            ]
          }
        ]
      });
      
      if (!sourceUserTopic) {
        return res.status(404).json({ error: 'Source user topic not found' });
      }
      
      // Create new topic for current user
      const newTopic = await Topic.create({
        name: `${sourceUserTopic.topic.name} (Copy)`,
        description: sourceUserTopic.topic.description
      });
      
      // Create user topic relationship
      const newUserTopic = await UserTopic.create({
        userId,
        topicId: newTopic.id,
        isShared: false,
        isPublic: false
      });
      
      // Optionally copy passages
      if (copyPassages && sourceUserTopic.userPassages && sourceUserTopic.userPassages.length > 0) {
        const passagesToCopy = sourceUserTopic.userPassages.map(up => ({
          userId,
          passageId: up.passageId,
          topicId: newTopic.id,
          notes: up.notes,
          highlightColor: up.highlightColor,
          isFavorite: up.isFavorite,
          originalUserId: up.userId
        }));
        
        await UserPassage.bulkCreate(passagesToCopy);
      }
      
      res.status(201).json(newUserTopic);
    } catch (error) {
      errorHandler.handleError(res, error, 'Failed to copy topic from user');
    }
  }
};

module.exports = userTopicsController;