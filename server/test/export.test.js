const request = require('supertest');
const app = require('../server');
const User = require('../models/User');
const Topic = require('../models/Topic');
const UserTopic = require('../models/UserTopic');
const UserPassage = require('../models/UserPassage');
const Passage = require('../models/Passage');
const { sequelize } = require('../models');

let testUser;
let testTopic;
let testPassage;
let authToken;

beforeAll(async () => {
  // Create test user
  testUser = await User.create({
    username: 'testuser',
    email: 'test@example.com',
    password: 'testpassword',
    role: 'user'
  });

  // Create test topic
  testTopic = await Topic.create({
    name: 'Test Topic',
    description: 'This is a test topic'
  });

  // Create test passage
  testPassage = await Passage.create({
    reference: 'John 3:16',
    text: 'For God so loved the world...',
    version: 'ESV',
    language: 'en'
  });

  // Create user topic
  await UserTopic.create({
    userId: testUser.id,
    topicId: testTopic.id,
    isShared: false,
    isPublic: false
  });

  // Create user passage
  await UserPassage.create({
    userId: testUser.id,
    passageId: testPassage.id,
    topicId: testTopic.id,
    notes: 'Test note',
    highlightColor: '#ffff00',
    isFavorite: true
  });

  // Login to get auth token
  const loginResponse = await request(app)
    .post('/api/auth/login')
    .send({
      email: 'test@example.com',
      password: 'testpassword'
    });

  authToken = loginResponse.body.token;
});

afterAll(async () => {
  // Clean up test data
  await UserPassage.destroy({ where: { userId: testUser.id } });
  await UserTopic.destroy({ where: { userId: testUser.id } });
  await Passage.destroy({ where: { id: testPassage.id } });
  await Topic.destroy({ where: { id: testTopic.id } });
  await User.destroy({ where: { id: testUser.id } });
  
  await sequelize.close();
});

describe('Export API', () => {
  describe('GET /users/:userId/export', () => {
    it('should export user data', async () => {
      const response = await request(app)
        .get(`/api/export/users/${testUser.id}/export`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.userId).toBe(testUser.id);
      expect(response.body.data.passages).toBeDefined();
      expect(response.body.data.topics).toBeDefined();
      expect(response.body.data.passages.length).toBe(1);
      expect(response.body.data.topics.length).toBe(1);
    });

    it('should not allow unauthorized access', async () => {
      const fakeUserId = 99999;
      await request(app)
        .get(`/api/export/users/${fakeUserId}/export`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);
    });
  });

  describe('GET /users/:userId/topics/:topicId/export', () => {
    it('should export topic data', async () => {
      const response = await request(app)
        .get(`/api/export/users/${testUser.id}/topics/${testTopic.id}/export`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.userId).toBe(testUser.id);
      expect(response.body.data.topicId).toBe(testTopic.id);
      expect(response.body.data.passages).toBeDefined();
      expect(response.body.data.passages.length).toBe(1);
    });

    it('should not allow unauthorized access', async () => {
      const fakeTopicId = 99999;
      await request(app)
        .get(`/api/export/users/${testUser.id}/topics/${fakeTopicId}/export`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);
    });
  });

  describe('GET /users/:userId/shared-topics/:topicId/export', () => {
    it('should export shared topic data', async () => {
      // Make the topic shared
      await UserTopic.update(
        { isShared: true },
        { where: { userId: testUser.id, topicId: testTopic.id } }
      );

      const response = await request(app)
        .get(`/api/export/users/${testUser.id}/shared-topics/${testTopic.id}/export`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.topicId).toBe(testTopic.id);
      expect(response.body.data.passages).toBeDefined();
    });
  });
});