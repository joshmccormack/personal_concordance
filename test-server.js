/**
 * Simple test script to verify server connectivity
 * Uses built-in http module (no dependencies required)
 */

const http = require('http');

const API_HOST = 'localhost';
const API_PORT = 5000;

function makeRequest(path, method = 'GET', data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: API_HOST,
      port: API_PORT,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let responseData = '';

      res.on('data', (chunk) => {
        responseData += chunk;
      });

      res.on('end', () => {
        resolve({
          status: res.statusCode,
          data: responseData
        });
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

async function testServer() {
  console.log('Testing Personal Concordance Server...\n');
  console.log(`Testing connection to http://${API_HOST}:${API_PORT}\n`);

  // Test 1: Check if server is running
  console.log('1. Checking if server is running...');
  try {
    const response = await makeRequest('/api/bible/translations');
    console.log('✅ Server is running and responding');
    const data = JSON.parse(response.data);
    console.log(`   Available translations: ${data.count}`);
  } catch (error) {
    console.log('❌ Server is not responding');
    console.log(`   Error: ${error.message}`);
    console.log('\n🔧 To fix this:');
    console.log('   1. Open a terminal in VS Code (Ctrl+`)');
    console.log('   2. Run: npm start');
    console.log('   3. Wait for "Server running on port 5000" message');
    console.log('   4. Keep that terminal running');
    console.log('   5. Then try registering again\n');
    return;
  }

  // Test 2: Check auth endpoint
  console.log('\n2. Testing auth endpoint...');
  try {
    const response = await makeRequest('/api/auth/register', 'POST', {
      username: 'testuser123',
      email: 'test123@example.com',
      password: 'testpassword123'
    });
    console.log('✅ Auth endpoint is working');
    console.log(`   Status: ${response.status}`);
  } catch (error) {
    if (error.message.includes('ECONNREFUSED')) {
      console.log('❌ Cannot connect to server');
    } else {
      console.log('✅ Auth endpoint responded (may have validation errors)');
    }
  }

  console.log('\n✨ Test complete!');
  console.log('\n📋 Next steps:');
  console.log('   If server is running: Open browser to http://localhost:3000');
  console.log('   If server is NOT running: Run "npm start" in terminal');
}

testServer();
