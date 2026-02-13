const Topic = require('../models/Topic');
const UserPassage = require('../models/UserPassage');
const UserTopic = require('../models/UserTopic');
const errorHandler = require('../utils/errorHandler');

const topicController = {
  
  // Get all topics
  async getAllTopics(req, res) {
    try {
      const topics = await Topic.find().sort({ name: 1 });
      res.json(topics);
    } catch (error) {
      errorHandler.handleError(res, error, 'Failed to get topics');
    }
  },
  
  // Create a new topic
  async createTopic(req, res) {
    try {
      const { name, description, color } = req.body;
      
      const existingTopic = await Topic.findOne({ name });
      if (existingTopic) {
        return res.status(400).json({ error: 'Topic with this name already exists' });
      }
      
      const newTopic = new Topic({
        name,
        description,
        color,
        createdBy: req.user.id
      });
      
      const savedTopic = await newTopic.save();
      res.status(201).json(savedTopic);
    } catch (error) {
      errorHandler.handleError(res, error, 'Failed to create topic');
    }
  },
  
  // Get topic by ID
  async getTopicById(req, res) {
    try {
      const topic = await Topic.findById(req.params.id)
        .populate('createdBy', 'username email');
      
      if (!topic) {
        return res.status(404).json({ error: 'Topic not found' });
      }
      
      res.json(topic);
    } catch (error) {
      errorHandler.handleError(res, error, 'Failed to get topic');
    }
  },
  
  // Update topic
  async updateTopic(req, res) {
    try {
      const { name, description, color } = req.body;
      
      const topic = await Topic.findById(req.params.id);
      if (!topic) {
        return res.status(404).json({ error: 'Topic not found' });
      }
      
      // Check if user has permission to update
      if (topic.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Unauthorized to update this topic' });
      }
      
      topic.name = name || topic.name;
      topic.description = description || topic.description;
      topic.color = color || topic.color;
      
      const updatedTopic = await topic.save();
      res.json(updatedTopic);
    } catch (error) {
      errorHandler.handleError(res, error, 'Failed to update topic');
    }
  },
  
  // Delete topic
  async deleteTopic(req, res) {
    try {
      const topic = await Topic.findById(req.params.id);
      if (!topic) {
        return res.status(404).json({ error: 'Topic not found' });
      }
      
      // Check if user has permission to delete
      if (topic.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Unauthorized to delete this topic' });
      }
      
      await topic.remove();
      res.json({ success: true, message: 'Topic deleted successfully' });
    } catch (error) {
      errorHandler.handleError(res, error, 'Failed to delete topic');
    }
  },
  
  // Get passages for a topic
  async getTopicPassages(req, res) {
    try {
      const topic = await Topic.findById(req.params.id);
      if (!topic) {
        return res.status(404).json({ error: 'Topic not found' });
      }
      
      const userPassages = await UserPassage.find({ topicId: req.params.id })
        .populate('passageId')
        .populate('userId', 'username email');
      
      res.json(userPassages);
    } catch (error) {
      errorHandler.handleError(res, error, 'Failed to get topic passages');
    }
  },
  
  // Copy topic to user's collection
  async copyTopicToUser(req, res) {
    try {
      const topic = await Topic.findById(req.params.id);
      if (!topic) {
        return res.status(404).json({ error: 'Topic not found' });
      }
      
      // Check if user already has this topic
      const existingUserTopic = await UserTopic.findOne({
        userId: req.user.id,
        topicId: req.params.id
      });
      
      if (existingUserTopic) {
        return res.status(400).json({ error: 'You already have this topic' });
      }
      
      // Create user topic relationship
      const userTopic = new UserTopic({
        userId: req.user.id,
        topicId: req.params.id,
        isShared: false,
        isPublic: false
      });
      
      const savedUserTopic = await userTopic.save();
      res.status(201).json(savedUserTopic);
    } catch (error) {
      errorHandler.handleError(res, error, 'Failed to copy topic to user');
    }
  }
};

module.exports = topicController;