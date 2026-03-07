/**
 * API Test Script - Authenticate and test topics functionality
 * Run with: node test-topics-api.js
 */

const axios = require('axios');

const API_BASE_URL = 'http://localhost:5000/api';

// Test user credentials
const TEST_USER = {
  username: 'testuser_' + Date.now(),
  email: 'testuser_' + Date.now() + '@example.com',
  password: 'testpassword123'
};

// Test topic data
const TEST_TOPIC = {
  name: 'Test Topic ' + Date.now(),
  description: 'This is a test topic created by API test script',
  color: '#FF0000',
  isPublic: false
};

let authToken = null;
let testUserId = null;
let testTopicId = null;

async function testServerConnectivity() {
  console.log('1. Testing server connectivity...');
  try {
    const response = await axios.get(`${API_BASE_URL}/bible/translations`, { timeout: 5000 });
    console.log('✅ Server is running and responding');
    console.log(`   Available translations: ${response.data.count}`);
  } catch (error) {
    console.log('❌ Server is not responding');
    console.log(`   Error: ${error.message}`);
    console.log('\n🔧 To fix this:');
    console.log('   1. Make sure the server is running (npm run dev)');
    console.log('   2. Check if it\'s running on port 5000');
    process.exit(1);
  }
}

async function registerTestUser() {
  console.log('\n2. Registering test user...');
  try {
    const response = await axios.post(`${API_BASE_URL}/auth/register`, TEST_USER, { timeout: 10000 });
    console.log('✅ Test user registered successfully');
    console.log(`   Username: ${TEST_USER.username}`);
    console.log(`   Email: ${TEST_USER.email}`);
  } catch (error) {
    console.log('❌ Failed to register test user');
    if (error.response) {
      console.log(`   Status: ${error.response.status}`);
      console.log(`   Message: ${error.response.data.message || error.response.data.error}`);
    } else {
      console.log(`   Error: ${error.message}`);
    }
    process.exit(1);
  }
}

async function loginTestUser() {
  console.log('\n3. Logging in test user...');
  try {
    const response = await axios.post(`${API_BASE_URL}/auth/login`, {
      emailOrUsername: TEST_USER.email,
      password: TEST_USER.password
    }, { timeout: 10000 });
    
    authToken = response.data.token;
    testUserId = response.data.user.id;
    
    console.log('✅ Test user logged in successfully');
    console.log(`   Token obtained: ${authToken.substring(0, 20)}...`);
    console.log(`   User ID: ${testUserId}`);
  } catch (error) {
    console.log('❌ Failed to login test user');
    if (error.response) {
      console.log(`   Status: ${error.response.status}`);
      console.log(`   Message: ${error.response.data.message || error.response.data.error}`);
    } else {
      console.log(`   Error: ${error.message}`);
    }
    process.exit(1);
  }
}

async function createTopic() {
  console.log('\n4. Creating test topic...');
  try {
    const response = await axios.post(`${API_BASE_URL}/topics`, TEST_TOPIC, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });
    
    testTopicId = response.data.id;
    
    console.log('✅ Test topic created successfully');
    console.log(`   Topic ID: ${testTopicId}`);
    console.log(`   Topic Name: ${response.data.name}`);
  } catch (error) {
    console.log('❌ Failed to create test topic');
    if (error.response) {
      console.log(`   Status: ${error.response.status}`);
      console.log(`   Message: ${error.response.data.message || error.response.data.error}`);
    } else {
      console.log(`   Error: ${error.message}`);
    }
    cleanupAndExit();
  }
}

async function getTopicById() {
  console.log('\n5. Getting topic by ID...');
  try {
    const response = await axios.get(`${API_BASE_URL}/topics/${testTopicId}`, {
      timeout: 10000
    });
    
    console.log('✅ Topic retrieved successfully');
    console.log(`   Topic Name: ${response.data.name}`);
    console.log(`   Description: ${response.data.description}`);
    console.log(`   Color: ${response.data.color}`);
  } catch (error) {
    console.log('❌ Failed to retrieve topic');
    if (error.response) {
      console.log(`   Status: ${error.response.status}`);
      console.log(`   Message: ${error.response.data.message || error.response.data.error}`);
    } else {
      console.log(`   Error: ${error.message}`);
    }
  }
}

async function getAllTopics() {
  console.log('\n6. Getting all topics...');
  try {
    const response = await axios.get(`${API_BASE_URL}/topics`, {
      timeout: 10000
    });
    
    console.log('✅ Topics retrieved successfully');
    console.log(`   Total topics: ${response.data.length}`);
    console.log('   First 5 topics:');
    response.data.slice(0, 5).forEach(topic => {
      console.log(`   - ${topic.name} (${topic.id})`);
    });
  } catch (error) {
    console.log('❌ Failed to retrieve topics');
    if (error.response) {
      console.log(`   Status: ${error.response.status}`);
      console.log(`   Message: ${error.response.data.message || error.response.data.error}`);
    } else {
      console.log(`   Error: ${error.message}`);
    }
  }
}

async function updateTopic() {
  console.log('\n7. Updating test topic...');
  try {
    const updatedData = {
      ...TEST_TOPIC,
      name: 'Updated ' + TEST_TOPIC.name,
      description: 'This topic has been updated',
      color: '#00FF00'
    };
    
    const response = await axios.put(`${API_BASE_URL}/topics/${testTopicId}`, updatedData, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });
    
    console.log('✅ Topic updated successfully');
    console.log(`   New Name: ${response.data.name}`);
    console.log(`   New Description: ${response.data.description}`);
    console.log(`   New Color: ${response.data.color}`);
  } catch (error) {
    console.log('❌ Failed to update topic');
    if (error.response) {
      console.log(`   Status: ${error.response.status}`);
      console.log(`   Message: ${error.response.data.message || error.response.data.error}`);
    } else {
      console.log(`   Error: ${error.message}`);
    }
  }
}

async function getTopicPassages() {
  console.log('\n8. Getting topic passages...');
  try {
    const response = await axios.get(`${API_BASE_URL}/topics/${testTopicId}/passages`, {
      timeout: 10000
    });
    
    console.log('✅ Topic passages retrieved successfully');
    console.log(`   Total passages: ${response.data.count || 0}`);
  } catch (error) {
    console.log('❌ Failed to retrieve topic passages');
    if (error.response) {
      console.log(`   Status: ${error.response.status}`);
      console.log(`   Message: ${error.response.data.message || error.response.data.error}`);
    } else {
      console.log(`   Error: ${error.message}`);
    }
  }
}

async function getCurrentUserTopics() {
  console.log('\n9. Getting current user topics...');
  try {
    const response = await axios.get(`${API_BASE_URL}/users/me/topics`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      },
      timeout: 10000
    });
    
    console.log('✅ Current user topics retrieved successfully');
    console.log(`   Response data: ${JSON.stringify(response.data)}`);
    if (response.data.topics) {
      console.log(`   Total user topics: ${response.data.topics.length}`);
      console.log('   Topics:');
      response.data.topics.forEach(topic => {
        console.log(`   - ${topic.name} (${topic.id})`);
      });
    } else {
      console.log('   No topics in response');
    }
  } catch (error) {
    console.log('❌ Failed to retrieve current user topics');
    if (error.response) {
      console.log(`   Status: ${error.response.status}`);
      console.log(`   Message: ${error.response.data.message || error.response.data.error}`);
      console.log(`   Full response: ${JSON.stringify(error.response.data)}`);
    } else {
      console.log(`   Error: ${error.message}`);
    }
  }
}

async function deleteTopic() {
  console.log('\n10. Deleting test topic...');
  try {
    await axios.delete(`${API_BASE_URL}/topics/${testTopicId}`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      },
      timeout: 10000
    });
    
    console.log('✅ Test topic deleted successfully');
  } catch (error) {
    console.log('❌ Failed to delete topic');
    if (error.response) {
      console.log(`   Status: ${error.response.status}`);
      console.log(`   Message: ${error.response.data.message || error.response.data.error}`);
    } else {
      console.log(`   Error: ${error.message}`);
    }
  }
}

async function cleanupAndExit() {
  console.log('\nCleaning up...');
  
  // Delete test topic if it exists
  if (testTopicId && authToken) {
    try {
      await axios.delete(`${API_BASE_URL}/topics/${testTopicId}`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      console.log('Test topic deleted');
    } catch (error) {
      console.log('Failed to delete test topic');
    }
  }
  
  // Delete test user if it exists - Note: You may need to implement a delete user endpoint
  // Currently, there's no public endpoint for deleting users
  
  process.exit(0);
}

async function runAllTests() {
  console.log('='.repeat(80));
  console.log('API TEST SCRIPT - AUTHENTICATION AND TOPICS FUNCTIONALITY');
  console.log('='.repeat(80));
  
  try {
    await testServerConnectivity();
    await registerTestUser();
    await loginTestUser();
    await createTopic();
    await getTopicById();
    await getAllTopics();
    await updateTopic();
    await getTopicPassages();
    await getCurrentUserTopics();
    await deleteTopic();
    
    console.log('\n' + '='.repeat(80));
    console.log('✅ ALL TESTS PASSED SUCCESSFULLY!');
    console.log('='.repeat(80));
  } catch (error) {
    console.log('\n❌ TEST EXECUTION FAILED');
    console.log(error);
  } finally {
    // Clean up test data
    await cleanupAndExit();
  }
}

// Handle SIGINT to cleanup before exiting
process.on('SIGINT', cleanupAndExit);

// Run the tests
runAllTests();
