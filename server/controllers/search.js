// Search controller
const asyncHandler = require('express-async-handler');
const SearchService = require('../services/searchService');

// @desc    Search passages
// @route   GET /api/search/passages
// @access  Private
const searchPassages = asyncHandler(async (req, res) => {
  const { query } = req.query;
  const { page, limit, includePrivate } = req.query;
  
  if (!query) {
    res.status(400);
    throw new Error('Search query is required');
  }
  
  const options = {
    page: page ? parseInt(page) : 1,
    limit: limit ? parseInt(limit) : 20,
    includePrivate: includePrivate === 'true'
  };
  
  const results = await SearchService.searchPassages(query, req.user._id, options);
  res.json(results);
});

// @desc    Advanced search for passages
// @route   GET /api/search/passages/advanced
// @access  Private
const advancedPassageSearch = asyncHandler(async (req, res) => {
  const { query } = req.query;
  const {
    book, version, language, minChapter, maxChapter,
    page, limit, includePrivate, user
  } = req.query;
  
  const filters = {
    book,
    version,
    language,
    minChapter,
    maxChapter,
    includePrivate: includePrivate === 'true',
    user
  };
  
  const options = {
    page: page ? parseInt(page) : 1,
    limit: limit ? parseInt(limit) : 20
  };
  
  const results = await SearchService.advancedPassageSearch(
    query,
    filters,
    req.user._id,
    options
  );
  
  res.json(results);
});

// @desc    Search topics
// @route   GET /api/search/topics
// @access  Private
const searchTopics = asyncHandler(async (req, res) => {
  const { query } = req.query;
  const { page, limit, includePrivate } = req.query;
  
  if (!query) {
    res.status(400);
    throw new Error('Search query is required');
  }
  
  const options = {
    page: page ? parseInt(page) : 1,
    limit: limit ? parseInt(limit) : 20,
    includePrivate: includePrivate === 'true'
  };
  
  const results = await SearchService.searchTopics(query, req.user._id, options);
  res.json(results);
});

// @desc    Search users
// @route   GET /api/search/users
// @access  Private
const searchUsers = asyncHandler(async (req, res) => {
  const { query } = req.query;
  const { page, limit } = req.query;
  
  if (!query) {
    res.status(400);
    throw new Error('Search query is required');
  }
  
  const options = {
    page: page ? parseInt(page) : 1,
    limit: limit ? parseInt(limit) : 20
  };
  
  const results = await SearchService.searchUsers(query, options);
  res.json(results);
});

// @desc    Get passages by topic
// @route   GET /api/search/topics/:topicId/passages
// @access  Private
const getPassagesByTopic = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  
  const options = {
    page: page ? parseInt(page) : 1,
    limit: limit ? parseInt(limit) : 20
  };
  
  const results = await SearchService.getPassagesByTopic(
    req.params.topicId,
    req.user._id,
    options
  );
  
  res.json(results);
});

// @desc    Get users who saved a passage
// @route   GET /api/search/passages/:passageId/users
// @access  Private
const getUsersWhoSavedPassage = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  
  const options = {
    page: page ? parseInt(page) : 1,
    limit: limit ? parseInt(limit) : 20
  };
  
  const results = await SearchService.getUsersWhoSavedPassage(
    req.params.passageId,
    options
  );
  
  res.json(results);
});

module.exports = {
  searchPassages,
  advancedPassageSearch,
  searchTopics,
  searchUsers,
  getPassagesByTopic,
  getUsersWhoSavedPassage
};