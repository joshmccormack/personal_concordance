const UserPassage = require('../models/UserPassage');
const UserTopic = require('../models/UserTopic');
const Passage = require('../models/Passage');
const Topic = require('../models/Topic');
const User = require('../models/User');

const exportService = {

  async exportUserData(userId) {
    try {
      // Get all user passages with associated topics and passage details
      const userPassages = await UserPassage.find({ user: userId })
        .populate('passage')
        .populate('topics');

      // Get all user topics
      const userTopics = await UserTopic.find({ user: userId })
        .populate('topic');

      // Format the data for export
      const exportData = {
        userId,
        timestamp: new Date().toISOString(),
        passages: userPassages.map(up => ({
          passageId: up.passage._id,
          reference: up.passage?.reference,
          text: up.passage?.text,
          version: up.passage?.version,
          language: up.passage?.language,
          topicId: up.topics.length > 0 ? up.topics[0]._id : null,
          topicName: up.topics.length > 0 ? up.topics[0].name : null,
          notes: up.notes,
          highlightColor: up.highlights.length > 0 ? up.highlights[0].color : null,
          isFavorite: up.isFavorite,
          createdAt: up.savedAt,
          updatedAt: up.savedAt
        })),
        topics: userTopics.map(ut => ({
          topicId: ut.topic._id,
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
      const userTopic = await UserTopic.findOne({ user: userId, topic: topicId })
        .populate('topic');

      if (!userTopic) {
        throw new Error('Topic not found');
      }

      // Get all passages for this topic
      const userPassages = await UserPassage.find({ user: userId, topics: topicId })
        .populate('passage');

      // Format the data for export
      const exportData = {
        userId,
        topicId,
        topicName: userTopic.topic?.name,
        topicDescription: userTopic.topic?.description,
        timestamp: new Date().toISOString(),
        passages: userPassages.map(up => ({
          passageId: up.passage._id,
          reference: up.passage?.reference,
          text: up.passage?.text,
          version: up.passage?.version,
          language: up.passage?.language,
          notes: up.notes,
          highlightColor: up.highlights.length > 0 ? up.highlights[0].color : null,
          isFavorite: up.isFavorite,
          createdAt: up.savedAt,
          updatedAt: up.savedAt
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
        topic: topicId,
        user: { $ne: userId },
        isShared: true
      })
        .populate('topic')
        .populate('user');

      if (!sharedTopic) {
        throw new Error('Shared topic not found');
      }

      // Get all passages for this shared topic
      const userPassages = await UserPassage.find({ topics: topicId })
        .populate('passage')
        .populate('user');

      // Format the data for export
      const exportData = {
        userId,
        topicId,
        topicName: sharedTopic.topic?.name,
        topicDescription: sharedTopic.topic?.description,
        sharedBy: {
          userId: sharedTopic.user._id,
          username: sharedTopic.user?.username,
          email: sharedTopic.user?.email
        },
        timestamp: new Date().toISOString(),
        passages: userPassages.map(up => ({
          passageId: up.passage._id,
          reference: up.passage?.reference,
          text: up.passage?.text,
          version: up.passage?.version,
          language: up.passage?.language,
          notes: up.notes,
          highlightColor: up.highlights.length > 0 ? up.highlights[0].color : null,
          isFavorite: up.isFavorite,
          createdAt: up.savedAt,
          updatedAt: up.savedAt,
          savedBy: {
            userId: up.user._id,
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