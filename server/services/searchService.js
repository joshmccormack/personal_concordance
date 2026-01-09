const Passage = require('../models/Passage');
const Topic = require('../models/Topic');
const User = require('../models/User');
const UserPassage = require('../models/UserPassage');

class SearchService {
  
  // Search passages by text content
  static async searchPassages(query, userId, options = {}) {
    const { page = 1, limit = 20, includePrivate = false } = options;
    
    // Build the base query
    let baseQuery = {
      $text: { $search: query }
    };
    
    // If not including private passages, only show public ones
    if (!includePrivate) {
      baseQuery.isPublic = true;
    }
    
    // Find passages matching the query
    const passages = await Passage.find(baseQuery)
      .sort({ _id: -1 }) // Sort by most recent
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('createdBy', 'username name');
    
    // Get total count for pagination
    const total = await Passage.countDocuments(baseQuery);
    
    // For each passage, check if the current user has saved it
    const passagesWithUserData = await Promise.all(passages.map(async (passage) => {
      const userPassage = userId 
        ? await UserPassage.findOne({ 
            user: userId, 
            passage: passage._id 
          }).populate('topics')
        : null;
      
      return {
        ...passage.toObject(),
        savedByUser: !!userPassage,
        userTopics: userPassage ? userPassage.topics : [],
        userNotes: userPassage ? userPassage.notes : null
      };
    }));
    
    return {
      results: passagesWithUserData,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    };
  }
  
  // Advanced search with filters
  static async advancedPassageSearch(query, filters = {}, userId, options = {}) {
    const { page = 1, limit = 20 } = options;
    const { 
      book, 
      version, 
      language, 
      minChapter, 
      maxChapter, 
      includePrivate = false,
      user: filterUserId
    } = filters;
    
    // Build the query
    let baseQuery = {};
    
    if (query) {
      baseQuery.$text = { $search: query };
    }
    
    // Apply filters
    if (book) {
      baseQuery.book = { $regex: new RegExp(book, 'i') };
    }
    
    if (version) {
      baseQuery.version = version;
    }
    
    if (language) {
      baseQuery.language = language;
    }
    
    if (minChapter || maxChapter) {
      baseQuery.chapter = {};
      if (minChapter) baseQuery.chapter.$gte = parseInt(minChapter);
      if (maxChapter) baseQuery.chapter.$lte = parseInt(maxChapter);
    }
    
    if (filterUserId) {
      baseQuery.createdBy = filterUserId;
    }
    
    if (!includePrivate) {
      baseQuery.isPublic = true;
    }
    
    // Find passages
    const passages = await Passage.find(baseQuery)
      .sort({ _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('createdBy', 'username name');
    
    const total = await Passage.countDocuments(baseQuery);
    
    // Enhance with user data
    const passagesWithUserData = await Promise.all(passages.map(async (passage) => {
      const userPassage = userId 
        ? await UserPassage.findOne({ 
            user: userId, 
            passage: passage._id 
          }).populate('topics')
        : null;
      
      return {
        ...passage.toObject(),
        savedByUser: !!userPassage,
        userTopics: userPassage ? userPassage.topics : [],
        userNotes: userPassage ? userPassage.notes : null
      };
    }));
    
    return {
      results: passagesWithUserData,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    };
  }
  
  // Search topics
  static async searchTopics(query, userId, options = {}) {
    const { page = 1, limit = 20, includePrivate = false } = options;
    
    let baseQuery = {
      $text: { $search: query }
    };
    
    if (!includePrivate) {
      baseQuery.isPublic = true;
    }
    
    const topics = await Topic.find(baseQuery)
      .sort({ _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('createdBy', 'username name')
      .populate('passages');
    
    const total = await Topic.countDocuments(baseQuery);
    
    // Enhance with user data
    const topicsWithUserData = await Promise.all(topics.map(async (topic) => {
      const userTopic = userId 
        ? await Topic.findOne({ 
            _id: topic._id,
            'sharedWith.user': userId 
          })
        : null;
      
      return {
        ...topic.toObject(),
        sharedWithUser: !!userTopic,
        permission: userTopic ? userTopic.sharedWith.find(s => s.user.toString() === userId.toString())?.permission : null
      };
    }));
    
    return {
      results: topicsWithUserData,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    };
  }
  
  // Search users
  static async searchUsers(query, options = {}) {
    const { page = 1, limit = 20 } = options;
    
    const users = await User.find({
      $or: [
        { username: { $regex: query, $options: 'i' } },
        { name: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } }
      ]
    })
    .select('username name email bio profilePicture')
    .sort({ _id: -1 })
    .skip((page - 1) * limit)
    .limit(limit);
    
    const total = await User.countDocuments({
      $or: [
        { username: { $regex: query, $options: 'i' } },
        { name: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } }
      ]
    });
    
    return {
      results: users,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    };
  }
  
  // Get passages by topic
  static async getPassagesByTopic(topicId, userId, options = {}) {
    const { page = 1, limit = 20 } = options;
    
    // Find the topic and populate passages
    const topic = await Topic.findById(topicId)
      .populate({
        path: 'passages',
        options: { 
          sort: { _id: -1 },
          skip: (page - 1) * limit,
          limit: limit 
        }
      });
    
    if (!topic) {
      throw new Error('Topic not found');
    }
    
    // Check privacy
    if (!topic.isPublic) {
      // If topic is private, check if user has access
      const hasAccess = userId && (
        topic.createdBy.toString() === userId.toString() ||
        topic.sharedWith.some(s => s.user.toString() === userId.toString())
      );
      
      if (!hasAccess) {
        throw new Error('Private topic - access denied');
      }
    }
    
    // Get full count of passages for this topic
    const total = topic.passages.length;
    
    // Enhance passages with user data
    const passagesWithUserData = await Promise.all(topic.passages.map(async (passage) => {
      const userPassage = userId 
        ? await UserPassage.findOne({ 
            user: userId, 
            passage: passage._id 
          }).populate('topics')
        : null;
      
      return {
        ...passage.toObject(),
        savedByUser: !!userPassage,
        userTopics: userPassage ? userPassage.topics : [],
        userNotes: userPassage ? userPassage.notes : null
      };
    }));
    
    return {
      topic: {
        id: topic._id,
        name: topic.name,
        description: topic.description,
        createdBy: topic.createdBy,
        isPublic: topic.isPublic
      },
      passages: passagesWithUserData,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    };
  }
  
  // Get users who saved a specific passage
  static async getUsersWhoSavedPassage(passageId, options = {}) {
    const { page = 1, limit = 20 } = options;
    
    // Find user passages for this passage
    const userPassages = await UserPassage.find({ passage: passageId })
      .populate('user', 'username name profilePicture')
      .populate('topics')
      .sort({ savedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
    
    const total = await UserPassage.countDocuments({ passage: passageId });
    
    return {
      users: userPassages.map(up => ({
        user: up.user,
        savedAt: up.savedAt,
        topics: up.topics,
        notes: up.notes,
        isFavorite: up.isFavorite
      })),
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    };
  }
}

module.exports = SearchService;