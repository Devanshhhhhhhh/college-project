const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

// Test data
const testUser = {
  name: 'Test User',
  email: 'test@sweep.com',
  phone: '9876543213',
  password: 'test123',
  address: {
    street: 'Test Street',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400004'
  }
};

let authToken = '';

async function testAPI() {
  console.log('🧪 Testing SWEEP Backend API...\n');

  try {
    // Test 1: Health Check
    console.log('1️⃣ Testing health check...');
    const healthResponse = await axios.get(`${BASE_URL.replace('/api', '')}/health`);
    console.log('✅ Health check passed:', healthResponse.data.message);

    // Test 2: User Registration
    console.log('\n2️⃣ Testing user registration...');
    const registerResponse = await axios.post(`${BASE_URL}/auth/register`, testUser);
    console.log('✅ Registration successful:', registerResponse.data.message);
    authToken = registerResponse.data.data.token;

    // Test 3: User Login
    console.log('\n3️⃣ Testing user login...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: testUser.email,
      password: testUser.password
    });
    console.log('✅ Login successful:', loginResponse.data.message);

    // Test 4: Get User Profile
    console.log('\n4️⃣ Testing get user profile...');
    const profileResponse = await axios.get(`${BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Profile retrieved:', profileResponse.data.data.user.name);

    // Test 5: Get Training Modules
    console.log('\n5️⃣ Testing training modules...');
    const trainingResponse = await axios.get(`${BASE_URL}/training/modules`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Training modules retrieved:', trainingResponse.data.data.modules.length, 'modules');

    // Test 6: Get Reward Items
    console.log('\n6️⃣ Testing reward items...');
    const rewardsResponse = await axios.get(`${BASE_URL}/rewards/items`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Reward items retrieved:', rewardsResponse.data.data.items.length, 'items');

    // Test 7: Get User Points
    console.log('\n7️⃣ Testing user points...');
    const pointsResponse = await axios.get(`${BASE_URL}/rewards/points`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ User points retrieved:', pointsResponse.data.data.points.currentPoints, 'points');

    // Test 8: Get Leaderboard
    console.log('\n8️⃣ Testing leaderboard...');
    const leaderboardResponse = await axios.get(`${BASE_URL}/rewards/leaderboard`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Leaderboard retrieved:', leaderboardResponse.data.data.leaderboard.length, 'users');

    // Test 9: Get Achievements
    console.log('\n9️⃣ Testing achievements...');
    const achievementsResponse = await axios.get(`${BASE_URL}/rewards/achievements`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Achievements retrieved:', achievementsResponse.data.data.achievements.length, 'achievements');

    // Test 10: Get Training Progress
    console.log('\n🔟 Testing training progress...');
    const progressResponse = await axios.get(`${BASE_URL}/training/progress`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Training progress retrieved:', progressResponse.data.data.progress.completed ? 'Completed' : 'Not completed');

    console.log('\n🎉 All API tests passed successfully!');
    console.log('\n📋 Test Summary:');
    console.log('   ✅ Health Check');
    console.log('   ✅ User Registration');
    console.log('   ✅ User Login');
    console.log('   ✅ Profile Retrieval');
    console.log('   ✅ Training Modules');
    console.log('   ✅ Reward Items');
    console.log('   ✅ User Points');
    console.log('   ✅ Leaderboard');
    console.log('   ✅ Achievements');
    console.log('   ✅ Training Progress');

  } catch (error) {
    console.error('\n❌ API test failed:', error.response?.data?.message || error.message);
    
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    }
    
    process.exit(1);
  }
}

// Run tests
testAPI();
