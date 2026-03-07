const { PrismaClient } = require('@prisma/client');
const errorHandler = require('../utils/errorHandler');

const prisma = new PrismaClient();

const topicController = {
  
  // Get all topics
  async getAllTopics(req, res) {
    try {
      const topics = await prisma.topic.findMany({
        orderBy: { name: 'asc' },
        include: {
          user: {
            select: { id: true, username: true, email: true }
          }
        }
      });
      res.json(topics);
    } catch (error) {
      errorHandler.handleError(res, error, 'Failed to get topics');
    }
  },
  
  // Create a new topic
  async createTopic(req, res) {
    try {
      const { name, description, color } = req.body;
      console.log('DEBUG server createTopic - received data:', { name, description, color });
      console.log('DEBUG server createTopic - user:', req.user?.id);
      
      const existingTopic = await prisma.topic.findFirst({
        where: { 
          name,
          createdBy: req.user.id
        }
      });
      if (existingTopic) {
        console.log('DEBUG server createTopic - topic already exists:', existingTopic);
        return res.status(400).json({ error: 'Topic with this name already exists' });
      }
      
      const newTopic = await prisma.topic.create({
        data: {
          name,
          description,
          color: color || '#4285F4',
          createdBy: req.user.id
        },
        include: {
          user: {
            select: { id: true, username: true, email: true }
          }
        }
      });
      
      // Create userTopic entry to associate the topic with the user
      const userTopic = await prisma.userTopic.create({
        data: {
          userId: req.user.id,
          topicId: newTopic.id,
          isShared: false,
          isPublic: false
        }
      });
      
      console.log('DEBUG server createTopic - created userTopic:', userTopic);
      
      console.log('DEBUG server createTopic - created topic:', newTopic);
      res.status(201).json(newTopic);
    } catch (error) {
      console.error('DEBUG server createTopic - error:', error);
      errorHandler.handleError(res, error, 'Failed to create topic');
    }
  },
  
  // Get topic by ID
  async getTopicById(req, res) {
    try {
      const topic = await prisma.topic.findUnique({
        where: { id: req.params.id },
        include: {
          user: {
            select: { id: true, username: true, email: true }
          }
        }
      });
      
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
      
      const topic = await prisma.topic.findUnique({
        where: { id: req.params.id }
      });
      if (!topic) {
        return res.status(404).json({ error: 'Topic not found' });
      }
      
      // Check if user has permission to update
      if (String(topic.createdBy) !== String(req.user.id) && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Unauthorized to update this topic' });
      }
      
      const updatedTopic = await prisma.topic.update({
        where: { id: req.params.id },
        data: {
          name: name || topic.name,
          description: description !== undefined ? description : topic.description,
          color: color || topic.color
        },
        include: {
          user: {
            select: { id: true, username: true, email: true }
          }
        }
      });
      
      res.json(updatedTopic);
    } catch (error) {
      errorHandler.handleError(res, error, 'Failed to update topic');
    }
  },
  
  // Delete topic
  async deleteTopic(req, res) {
    try {
      const topic = await prisma.topic.findUnique({
        where: { id: req.params.id }
      });
      if (!topic) {
        return res.status(404).json({ error: 'Topic not found' });
      }
      
      // Check if user has permission to delete
      if (String(topic.createdBy) !== String(req.user.id) && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Unauthorized to delete this topic' });
      }
      
      await prisma.topic.delete({
        where: { id: req.params.id }
      });
      
      res.json({ success: true, message: 'Topic deleted successfully' });
    } catch (error) {
      errorHandler.handleError(res, error, 'Failed to delete topic');
    }
  },
  
  // Get passages for a topic
  async getTopicPassages(req, res) {
    try {
      const topic = await prisma.topic.findUnique({
        where: { id: req.params.id }
      });
      if (!topic) {
        return res.status(404).json({ error: 'Topic not found' });
      }
      
      const userPassages = await prisma.userPassage.findMany({
        where: {
          topics: {
            some: { topicId: req.params.id }
          }
        },
        include: {
          passage: true,
          user: {
            select: { id: true, username: true, email: true }
          },
          topics: {
            include: {
              topic: true
            }
          }
        }
      });
      
      // Transform to match expected format
      const transformed = userPassages.map(up => ({
        ...up,
        passageId: up.passage,
        userId: up.user,
        topics: up.topics.map(t => t.topic)
      }));
      
      res.json(transformed);
    } catch (error) {
      errorHandler.handleError(res, error, 'Failed to get topic passages');
    }
  },
  
  // Copy topic to user's collection
  async copyTopicToUser(req, res) {
    try {
      const topic = await prisma.topic.findUnique({
        where: { id: req.params.id }
      });
      if (!topic) {
        return res.status(404).json({ error: 'Topic not found' });
      }
      
      // Check if user already has this topic
      const existingUserTopic = await prisma.userTopic.findUnique({
        where: {
          userId_topicId: {
            userId: req.user.id,
            topicId: req.params.id
          }
        }
      });
      
      if (existingUserTopic) {
        return res.status(400).json({ error: 'You already have this topic' });
      }
      
      // Create user topic relationship
      const userTopic = await prisma.userTopic.create({
        data: {
          userId: req.user.id,
          topicId: req.params.id,
          isShared: false,
          isPublic: false
        },
        include: {
          topic: true
        }
      });
      
      res.status(201).json(userTopic);
    } catch (error) {
      errorHandler.handleError(res, error, 'Failed to copy topic to user');
    }
  }
};

module.exports = topicController;