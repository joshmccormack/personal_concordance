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

describe('User Topics API', () => {
  describe('GET /users/:userId/topics', () => {
    it('should return empty array for user with no topics', async () => {
      const response = await request(app)
        .get(`/api/users/${testUser.id}/topics`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBeTruthy();
      expect(response.body.length).toBe(0);
    });

    it('should return user topics', async () => {
      // Create a user topic first
      await UserTopic.create({
        userId: testUser.id,
        topicId: testTopic.id,
        isShared: false,
        isPublic: false
      });

      const response = await request(app)
        .get(`/api/users/${testUser.id}/topics`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBeTruthy();
      expect(response.body.length).toBe(1);
      expect(response.body[0].topic.name).toBe('Test Topic');
    });
  });

  describe('POST /users/:userId/topics', () => {
    it('should create a new topic for user', async () => {
      const newTopicData = {
        name: 'New Test Topic',
        description: 'This is a new test topic',
        isShared: true,
        isPublic: false
      };

      const response = await request(app)
        .post(`/api/users/${testUser.id}/topics`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(newTopicData)
        .expect(201);

      expect(response.body.topic).toBeDefined();
      expect(response.body.topic.name).toBe('New Test Topic');
      expect(response.body.isShared).toBe(true);
    });
  });

  describe('GET /users/:userId/topics/:topicId', () => {
    it('should return a specific user topic with passages', async () => {
      // Create user passage first
      await UserPassage.create({
        userId: testUser.id,
        passageId: testPassage.id,
        topicId: testTopic.id,
        notes: 'Test note',
        highlightColor: '#ffff00',
        isFavorite: true
      });

      const response = await request(app)
        .get(`/api/users/${testUser.id}/topics/${testTopic.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.topic.name).toBe('Test Topic');
      expect(response.body.userPassages).toBeDefined();
      expect(response.body.userPassages.length).toBe(1);
    });
  });

  describe('PATCH /users/:userId/topics/:topicId/sharing', () => {
    it('should update sharing status', async () => {
      const response = await request(app)
        .patch(`/api/users/${testUser.id}/topics/${testTopic.id}/sharing`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ isShared: true })
        .expect(200);

      expect(response.body.isShared).toBe(true);
    });
  });

  describe('POST /users/:userId/topics/:topicId/copy', () => {
    it('should copy a topic from another user', async () => {
      // Create another user
      const otherUser = await User.create({
        username: 'otheruser',
        email: 'other@example.com',
        password: 'otherpassword',
        role: 'user'
      });

      // Create user topic for other user
      await UserTopic.create({
        userId: otherUser.id,
        topicId: testTopic.id,
        isShared: true,
        isPublic: false
      });

      const response = await request(app)
        .post(`/api/users/${testUser.id}/topics/${testTopic.id}/copy`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ copyPassages: true })
        .expect(201);

      expect(response.body.topic).toBeDefined();
      expect(response.body.topic.name).toContain('(Copy)');

      // Clean up
      await UserTopic.destroy({ where: { userId: otherUser.id } });
      await User.destroy({ where: { id: otherUser.id } });
    });
  });
});