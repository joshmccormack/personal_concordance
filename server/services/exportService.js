const UserPassage = require('../models/UserPassage');
const UserTopic = require('../models/UserTopic');
const Passage = require('../models/Passage');
const Topic = require('../models/Topic');
const User = require('../models/User');
const { Op } = require('sequelize');

const exportService = {
  
  async exportUserData(userId) {
    try {
      // Get all user passages with associated topics and passage details
      const userPassages = await UserPassage.findAll({
        where: { userId },
        include: [
          {
            model: Passage,
            as: 'passage'
          },
          {
            model: Topic,
            as: 'topic'
          }
        ]
      });
      
      // Get all user topics
      const userTopics = await UserTopic.findAll({
        where: { userId },
        include: [
          {
            model: Topic,
            as: 'topic'
          }
        ]
      });
      
      // Format the data for export
      const exportData = {
        userId,
        timestamp: new Date().toISOString(),
        passages: userPassages.map(up => ({
          passageId: up.passageId,
          reference: up.passage?.reference,
          text: up.passage?.text,
          version: up.passage?.version,
          language: up.passage?.language,
          topicId: up.topicId,
          topicName: up.topic?.name,
          notes: up.notes,
          highlightColor: up.highlightColor,
          isFavorite: up.isFavorite,
          createdAt: up.createdAt,
          updatedAt: up.updatedAt
        })),
        topics: userTopics.map(ut => ({
          topicId: ut.topicId,
          name: ut.topic?.name,
          description: ut.topic?.description,
          isShared: ut.isShared,
          isPublic: ut.isPublic,
          createdAt: ut.createdAt,
          updatedAt: ut.updatedAt
        }))
      };
      
      return exportData;
    } catch (error) {
      console.error('Error exporting user data:', error);
      throw error;
    }
  },
  
  async exportTopicData(userId, topicId) {
    try {
      // Get topic details
      const userTopic = await UserTopic.findOne({
        where: { userId, topicId },
        include: [
          {
            model: Topic,
            as: 'topic'
          }
        ]
      });
      
      if (!userTopic) {
        throw new Error('Topic not found');
      }
      
      // Get all passages for this topic
      const userPassages = await UserPassage.findAll({
        where: { userId, topicId },
        include: [
          {
            model: Passage,
            as: 'passage'
          }
        ]
      });
      
      // Format the data for export
      const exportData = {
        userId,
        topicId,
        topicName: userTopic.topic?.name,
        topicDescription: userTopic.topic?.description,
        timestamp: new Date().toISOString(),
        passages: userPassages.map(up => ({
          passageId: up.passageId,
          reference: up.passage?.reference,
          text: up.passage?.text,
          version: up.passage?.version,
          language: up.passage?.language,
          notes: up.notes,
          highlightColor: up.highlightColor,
          isFavorite: up.isFavorite,
          createdAt: up.createdAt,
          updatedAt: up.updatedAt
        })),
        topicInfo: {
          isShared: userTopic.isShared,
          isPublic: userTopic.isPublic,
          createdAt: userTopic.createdAt,
          updatedAt: userTopic.updatedAt
        }
      };
      
      return exportData;
    } catch (error) {
      console.error('Error exporting topic data:', error);
      throw error;
    }
  },
  
  async exportSharedTopicData(userId, topicId) {
    try {
      // Get the shared topic
      const sharedTopic = await UserTopic.findOne({
        where: { 
          topicId,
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
      
      if (!sharedTopic) {
        throw new Error('Shared topic not found');
      }
      
      // Get all passages for this shared topic
      const userPassages = await UserPassage.findAll({
        where: { topicId },
        include: [
          {
            model: Passage,
            as: 'passage'
          },
          {
            model: User,
            as: 'user'
          }
        ]
      });
      
      // Format the data for export
      const exportData = {
        userId,
        topicId,
        topicName: sharedTopic.topic?.name,
        topicDescription: sharedTopic.topic?.description,
        sharedBy: {
          userId: sharedTopic.userId,
          username: sharedTopic.user?.username,
          email: sharedTopic.user?.email
        },
        timestamp: new Date().toISOString(),
        passages: userPassages.map(up => ({
          passageId: up.passageId,
          reference: up.passage?.reference,
          text: up.passage?.text,
          version: up.passage?.version,
          language: up.passage?.language,
          notes: up.notes,
          highlightColor: up.highlightColor,
          isFavorite: up.isFavorite,
          createdAt: up.createdAt,
          updatedAt: up.updatedAt,
          savedBy: {
            userId: up.userId,
            username: up.user?.username
          }
        })),
        topicInfo: {
          isShared: sharedTopic.isShared,
          isPublic: sharedTopic.isPublic,
          createdAt: sharedTopic.createdAt,
          updatedAt: sharedTopic.updatedAt
        }
      };
      
      return exportData;
    } catch (error) {
      console.error('Error exporting shared topic data:', error);
      throw error;
    }
  }
};

module.exports = exportService;