// Mock database for testing without MongoDB

const mockDB = {
  users: [],
  passages: [],
  topics: [],
  userTopics: [],
  notifications: []
};

// Mock User model
const mockUserModel = {
  findOne: async (query) => {
    return mockDB.users.find(user => {
      return Object.keys(query).every(key => user[key] === query[key]);
    }) || null;
  },
  findById: async (id) => {
    return mockDB.users.find(user => user._id === id) || null;
  },
  create: async (userData) => {
    const newUser = { ...userData, _id: mockDB.users.length + 1 };
    mockDB.users.push(newUser);
    return newUser;
  },
  updateOne: async (query, update) => {
    const userIndex = mockDB.users.findIndex(user => {
      return Object.keys(query).every(key => user[key] === query[key]);
    });
    if (userIndex !== -1) {
      mockDB.users[userIndex] = { ...mockDB.users[userIndex], ...update };
      return { matchedCount: 1, modifiedCount: 1 };
    }
    return { matchedCount: 0, modifiedCount: 0 };
  }
};

// Mock Passage model
const mockPassageModel = {
  find: async (query = {}) => {
    return mockDB.passages.filter(passage => {
      return Object.keys(query).every(key => passage[key] === query[key]);
    });
  },
  findById: async (id) => {
    return mockDB.passages.find(passage => passage._id === id) || null;
  },
  create: async (passageData) => {
    const newPassage = { ...passageData, _id: mockDB.passages.length + 1 };
    mockDB.passages.push(newPassage);
    return newPassage;
  }
};

// Mock Topic model
const mockTopicModel = {
  find: async (query = {}) => {
    return mockDB.topics.filter(topic => {
      return Object.keys(query).every(key => topic[key] === query[key]);
    });
  },
  findById: async (id) => {
    return mockDB.topics.find(topic => topic._id === id) || null;
  },
  create: async (topicData) => {
    const newTopic = { ...topicData, _id: mockDB.topics.length + 1 };
    mockDB.topics.push(newTopic);
    return newTopic;
  }
};

// Mock UserTopic model
const mockUserTopicModel = {
  find: async (query = {}) => {
    return mockDB.userTopics.filter(userTopic => {
      return Object.keys(query).every(key => userTopic[key] === query[key]);
    });
  },
  create: async (userTopicData) => {
    const newUserTopic = { ...userTopicData, _id: mockDB.userTopics.length + 1 };
    mockDB.userTopics.push(newUserTopic);
    return newUserTopic;
  }
};

// Mock Notification model
const mockNotificationModel = {
  find: async (query = {}) => {
    return mockDB.notifications.filter(notification => {
      return Object.keys(query).every(key => notification[key] === query[key]);
    });
  },
  create: async (notificationData) => {
    const newNotification = { ...notificationData, _id: mockDB.notifications.length + 1 };
    mockDB.notifications.push(newNotification);
    return newNotification;
  }
};

module.exports = {
  mockUserModel,
  mockPassageModel,
  mockTopicModel,
  mockUserTopicModel,
  mockNotificationModel,
  isMockMode: true
};