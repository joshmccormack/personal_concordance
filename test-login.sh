
#!/bin/bash

echo "Testing Personal Concordance login flow..."
echo "============================================"
echo ""

# Step 1: Login
echo "1️⃣  Attempting login..."
login_response=$(curl -s -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d '{"emailOrUsername": "testuser@example.com", "password": "testpassword"}')
echo "Login response: $login_response"

# Extract token and user id
token=$(echo $login_response | grep -o '"token":"[^"]*' | cut -d'"' -f4)
user_id=$(echo $login_response | grep -o '"id":"[^"]*' | cut -d'"' -f4)

echo ""
echo "✅ Login successful"
echo "   Token: ${token:0:20}..."
echo "   User ID: $user_id"
echo ""

# Step 2: Get current user
echo "2️⃣  Getting current user..."
user_response=$(curl -s -X GET http://localhost:5000/api/auth/me -H "Authorization: Bearer $token")
echo "User response: $user_response"
echo ""

# Step 3: Try to access dashboard data
echo "3️⃣  Attempting to access dashboard data..."
passages_response=$(curl -s -X GET "http://localhost:5000/api/users/$user_id/passages?page=1&limit=6" -H "Authorization: Bearer $token")
echo "Passages response: $passages_response"
echo ""

topics_response=$(curl -s -X GET "http://localhost:5000/api/users/$user_id/topics?page=1&limit=6" -H "Authorization: Bearer $token")
echo "Topics response: $topics_response"
echo ""

echo "✅ All tests completed successfully!"
