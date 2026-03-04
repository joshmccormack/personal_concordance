
const axios = require('axios');

async function testLogin() {
  console.log('Testing login flow...');

  try {
    // Step 1: Login
    console.log('1. Logging in with test user...');
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      emailOrUsername: 'testuser@example.com',
      password: 'testpassword'
    });

    console.log('✅ Login successful');
    const { user, token } = loginResponse.data;
    console.log(`   User: ${user.username}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Token length: ${token.length}`);

    // Step 2: Get current user
    console.log('2. Getting current user...');
    const userResponse = await axios.get('http://localhost:5000/api/auth/me', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    console.log('✅ Current user retrieved');
    console.log(`   User: ${userResponse.data.username}`);
    console.log(`   Email: ${userResponse.data.email}`);

    // Step 3: Test dashboard endpoints
    console.log('3. Testing dashboard endpoints...');
    const passagesResponse = await axios.get(`http://localhost:5000/api/users/${user.id}/passages?page=1&limit=6`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    console.log('✅ Passages endpoint');
    console.log(`   Passages found: ${passagesResponse.data.userPassages?.length || 0}`);

    const topicsResponse = await axios.get(`http://localhost:5000/api/users/${user.id}/topics?page=1&limit=6`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    console.log('✅ Topics endpoint');
    console.log(`   Topics found: ${topicsResponse.data.topics?.length || 0}`);

    console.log('🎉 All tests passed!');

  } catch (error) {
    console.error('❌ Error:', error.response?.data?.message || error.message);
    if (error.response?.data) {
      console.error('   Response data:', error.response.data);
    }
  }
}

// Run the test
testLogin();
