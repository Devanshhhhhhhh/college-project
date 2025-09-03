# SWEEP Backend API Documentation

## Overview
The SWEEP (Software-Only Smart Waste Management) backend provides a comprehensive REST API for waste management, QR code tracking, AI-powered analysis, and gamification features.

## Base URL
```
http://localhost:5000/api
```

## Authentication
Most endpoints require authentication using JWT tokens. Include the token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## API Endpoints

### Authentication

#### POST /auth/register
Register a new user.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "password": "password123",
  "address": {
    "street": "123 Main St",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001",
    "coordinates": {
      "latitude": 19.0760,
      "longitude": 72.8777
    }
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": { /* user object */ },
    "token": "jwt-token"
  }
}
```

#### POST /auth/login
Login user.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { /* user object */ },
    "token": "jwt-token"
  }
}
```

#### GET /auth/me
Get current user profile.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "user": { /* user object */ }
  }
}
```

### QR Code Management

#### POST /qr/generate
Generate QR codes for bins (Admin only).

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "count": 5,
  "binType": "dry",
  "binSize": "medium",
  "binColor": "#2196F3"
}
```

#### POST /qr/create-bin
Create a new bin with QR code (Admin only).

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "binType": "dry",
  "binSize": "medium",
  "binColor": "#2196F3",
  "location": {
    "address": {
      "street": "123 Main St",
      "city": "Mumbai",
      "state": "Maharashtra",
      "pincode": "400001"
    },
    "coordinates": {
      "latitude": 19.0760,
      "longitude": 72.8777
    },
    "area": "Downtown",
    "ward": "Ward 1"
  }
}
```

#### POST /qr/scan
Scan QR code and record waste collection (Collector only).

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "qrCode": "SWEEP_DRY_SAMPLE_1",
  "isCorrectSegregation": true,
  "wasteAmount": 2.5,
  "notes": "Properly segregated"
}
```

#### GET /qr/bins
Get all bins with pagination and filters (Admin only).

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 10)
- `binType` (string): Filter by bin type
- `status` (string): Filter by status
- `area` (string): Filter by area
- `assigned` (boolean): Filter by assignment status

### Waste Reports

#### POST /waste/report
Create a new waste report.

**Headers:** `Authorization: Bearer <token>`

**Request Body (multipart/form-data):**
```json
{
  "title": "Illegal waste dumping",
  "description": "Found mixed waste dumped in public area",
  "wasteType": "mixed",
  "wasteAmount": "large",
  "estimatedWeight": 10,
  "location": {
    "address": {
      "street": "123 Main St",
      "city": "Mumbai",
      "state": "Maharashtra",
      "pincode": "400001"
    },
    "coordinates": {
      "latitude": 19.0760,
      "longitude": 72.8777
    },
    "area": "Downtown",
    "ward": "Ward 1",
    "landmark": "Near park"
  },
  "category": "public_space",
  "urgency": "normal",
  "isAnonymous": false,
  "contactPreference": "app_notification",
  "photos": [/* file uploads */]
}
```

#### GET /waste/reports
Get waste reports with filters and pagination.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 10)
- `status` (string): Filter by status
- `wasteType` (string): Filter by waste type
- `category` (string): Filter by category
- `priority` (string): Filter by priority

#### PUT /waste/reports/:id/verify
Verify waste report (Admin only).

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "verificationNotes": "Report verified by field inspection"
}
```

#### PUT /waste/reports/:id/resolve
Resolve waste report (Collector/Admin).

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "resolutionNotes": "Waste collected and disposed properly",
  "actionTaken": "Cleaned the area and installed warning signs",
  "cost": 500
}
```

### Training & Certification

#### GET /training/modules
Get all training modules.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "modules": [
      {
        "id": 1,
        "title": "Introduction to Waste Segregation",
        "description": "Learn the basics of waste segregation",
        "duration": 15,
        "isCompleted": false,
        "content": [/* module content */]
      }
    ],
    "userProgress": {
      "completed": false,
      "score": 0,
      "certificateId": null
    }
  }
}
```

#### POST /training/submit-quiz
Submit quiz answers and get results.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "moduleId": 1,
  "answers": [1, 0, 2, 1]
}
```

### Rewards & Gamification

#### GET /rewards/items
Get all reward items.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 1,
        "name": "Compost Kit",
        "description": "Complete home composting kit",
        "points": 100,
        "category": "eco_products",
        "stock": 50,
        "available": true
      }
    ],
    "userPoints": 150,
    "userLevel": "Intermediate"
  }
}
```

#### POST /rewards/redeem
Redeem reward item.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "itemId": 1,
  "quantity": 1
}
```

#### GET /rewards/leaderboard
Get reward points leaderboard.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `limit` (number): Number of top users (default: 10)
- `period` (string): Time period (week/month/all)

#### GET /rewards/achievements
Get user achievements.

**Headers:** `Authorization: Bearer <token>`

### User Management

#### GET /users/leaderboard
Get user leaderboard.

**Headers:** `Authorization: Bearer <token>`

#### GET /users/statistics
Get user statistics (Admin only).

**Headers:** `Authorization: Bearer <token>`

### Admin Dashboard

#### GET /admin/dashboard
Get admin dashboard statistics.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "overview": {
      "totalUsers": 150,
      "activeUsers": 120,
      "totalBins": 500,
      "activeBins": 480,
      "totalReports": 75,
      "pendingReports": 15,
      "complianceRate": 85,
      "totalPoints": 15000
    },
    "recentActivity": {
      "users": [/* recent users */],
      "reports": [/* recent reports */],
      "scans": [/* recent scans */]
    }
  }
}
```

#### GET /admin/analytics
Get detailed analytics (Admin only).

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `period` (string): Time period (week/month/year)

#### POST /admin/bulk-assign
Bulk assign bins to users (Admin only).

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "assignments": [
    {
      "binId": "bin-id-1",
      "userId": "user-id-1"
    },
    {
      "binId": "bin-id-2",
      "userId": "user-id-2"
    }
  ]
}
```

## Error Responses

All endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "errors": ["Detailed error messages"] // Optional
}
```

## Common HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## Rate Limiting

The API implements rate limiting:
- 100 requests per 15 minutes per IP address
- Exceeded limits return 429 status code

## File Uploads

For file uploads (photos), use `multipart/form-data`:
- Maximum file size: 5MB
- Supported formats: JPEG, PNG, GIF
- Files are stored in `uploads/waste-reports/` directory

## Pagination

List endpoints support pagination with the following response format:

```json
{
  "success": true,
  "data": {
    "items": [/* array of items */],
    "pagination": {
      "page": 1,
      "limit": 10,
      "totalDocs": 100,
      "totalPages": 10,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

## Sample Users

For testing, the following users are created during initialization:

- **Admin**: admin@sweep.com / admin123
- **Citizen**: citizen@sweep.com / citizen123
- **Collector**: collector@sweep.com / collector123

## Getting Started

1. Install dependencies: `npm install`
2. Set up environment variables: Copy `env.example` to `.env`
3. Initialize database: `npm run init`
4. Start development server: `npm run dev`

The API will be available at `http://localhost:5000/api`
