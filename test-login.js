const axios = require('axios');

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

async function testLogin() {
  try {
    console.log('Testing login endpoint...');
    const response = await api.post('/auth/login', {
      emailOrUsername: 'josh@interactiveqa.com',
      password: 'password123'
    });
    console.log('✅ Login successful');
    console.log('Response:', response.data);
  } catch (error) {
    console.log('❌ Login failed');
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Data:', error.response.data);
    } else {
      console.log('Error:', error.message);
    }
  }
}

testLogin();