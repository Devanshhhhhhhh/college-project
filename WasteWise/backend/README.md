# SWEEP Backend

A comprehensive Node.js backend for the SWEEP (Software-Only Smart Waste Management) system, featuring QR code tracking, AI-powered waste classification, gamification, and real-time analytics.

## 🚀 Features

### Core Functionality
- **User Management**: Registration, authentication, role-based access control
- **QR Code System**: Generate, manage, and track QR-coded waste bins
- **Waste Reporting**: Photo uploads, AI analysis, and report management
- **Training & Certification**: Interactive training modules with quizzes
- **Rewards & Gamification**: Points system, leaderboards, achievements
- **Admin Dashboard**: Real-time analytics and management tools

### Technical Features
- **RESTful API**: Comprehensive REST endpoints with JWT authentication
- **Database**: MongoDB with Mongoose ODM and pagination
- **File Uploads**: Multer for image uploads with validation
- **AI Integration**: Simulated AI service for waste classification
- **Security**: Helmet, rate limiting, CORS, input validation
- **Error Handling**: Comprehensive error handling and logging

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- npm or yarn

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` with your configuration:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/sweep
   JWT_SECRET=your-super-secret-jwt-key
   NODE_ENV=development
   ```

4. **Initialize the database**
   ```bash
   npm run init
   ```
   
   This creates:
   - Admin user: admin@sweep.com / admin123
   - Citizen user: citizen@sweep.com / citizen123
   - Collector user: collector@sweep.com / collector123
   - Sample QR bins for testing

5. **Start the development server**
   ```bash
   npm run dev
   ```

The API will be available at `http://localhost:5000/api`

## 🧪 Testing

Run the API test suite:
```bash
npm run test-api
```

This tests all major endpoints including:
- Health check
- User registration and login
- Profile management
- Training modules
- Reward system
- Leaderboards
- Achievements

## 📚 API Documentation

Complete API documentation is available in [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)

### Quick Start Examples

**Register a new user:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "9876543210",
    "password": "password123",
    "address": {
      "street": "123 Main St",
      "city": "Mumbai",
      "state": "Maharashtra",
      "pincode": "400001"
    }
  }'
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

**Get user profile (with token):**
```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🏗️ Project Structure

```
backend/
├── models/              # MongoDB schemas
│   ├── User.js         # User model with roles and stats
│   ├── QRBin.js        # QR bin model with tracking
│   └── WasteReport.js  # Waste report model with AI analysis
├── routes/             # API route handlers
│   ├── auth.js         # Authentication routes
│   ├── users.js        # User management routes
│   ├── qr.js           # QR code management routes
│   ├── waste.js        # Waste report routes
│   ├── training.js     # Training module routes
│   ├── rewards.js      # Rewards and gamification routes
│   └── admin.js        # Admin dashboard routes
├── middleware/         # Custom middleware
│   └── auth.js         # JWT authentication middleware
├── services/           # Business logic services
│   └── aiService.js    # AI waste classification service
├── uploads/            # File upload directory
├── logs/               # Application logs
├── server.js           # Main server file
├── start.js            # Database initialization script
├── test-api.js         # API testing script
└── package.json        # Dependencies and scripts
```

## 🔐 Authentication & Authorization

The API uses JWT tokens for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### User Roles
- **citizen**: Can report waste, participate in training, earn rewards
- **collector**: Can scan QR codes, resolve reports, manage bins
- **admin**: Full access to all features and analytics
- **green_champion**: Admin privileges with focus on community engagement

## 🗄️ Database Models

### User Model
- Basic info (name, email, phone, password)
- Address and location data
- Role and status management
- Training and certification status
- Reward points and statistics
- Assigned QR bins

### QRBin Model
- QR code generation and management
- Bin type and location tracking
- Collection schedules and statistics
- Assignment to users
- Maintenance history

### WasteReport Model
- Report creation with photos
- AI analysis results
- Status tracking (pending, verified, resolved)
- Assignment to collectors
- Reward point allocation

## 🤖 AI Integration

The backend includes a simulated AI service for waste classification:

- **Image Analysis**: Classifies uploaded photos into waste types
- **Text Classification**: Analyzes text descriptions
- **Confidence Scoring**: Provides confidence levels for classifications
- **Training Data**: Logs analysis results for model improvement

In production, this can be replaced with:
- Google Vision AI
- Custom TensorFlow/PyTorch models
- Roboflow API

## 🎮 Gamification System

### Points System
- **Correct segregation**: +10 points per scan
- **Photo uploads**: +20 points per verified report
- **Training completion**: +50 points
- **Achievements**: Bonus points for milestones

### Levels
- Beginner (0-49 points)
- Intermediate (50-199 points)
- Advanced (200-499 points)
- Expert (500-999 points)
- Master (1000+ points)

### Achievements
- First Steps: Complete first report
- Photo Reporter: Upload 10 photos
- Segregation Master: 100% compliance
- Training Complete: Finish training
- Point Collector: Earn 500 points

## 📊 Analytics & Reporting

### Admin Dashboard
- Real-time statistics
- User activity tracking
- Compliance rate monitoring
- Waste type distribution
- Geographic analytics

### Export Features
- User data export
- Bin statistics export
- Report analytics export
- Custom date range filtering

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 5000 |
| `MONGODB_URI` | MongoDB connection string | mongodb://localhost:27017/sweep |
| `JWT_SECRET` | JWT signing secret | sweep-secret-key |
| `NODE_ENV` | Environment mode | development |
| `FRONTEND_URL` | Frontend URL for CORS | http://localhost:3000 |
| `MAX_FILE_SIZE` | Maximum file upload size | 5242880 (5MB) |

### Rate Limiting
- 100 requests per 15 minutes per IP
- Configurable via environment variables

## 🚀 Deployment

### Local Development
```bash
npm run dev
```

### Production
```bash
npm start
```

### Docker (Optional)
```bash
docker build -t sweep-backend .
docker run -p 5000:5000 sweep-backend
```

## 📝 Scripts

| Script | Description |
|--------|-------------|
| `npm start` | Start production server |
| `npm run dev` | Start development server with nodemon |
| `npm run init` | Initialize database with sample data |
| `npm run test` | Run Jest tests |
| `npm run test-api` | Run API integration tests |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Check the API documentation
- Review the test files for usage examples
- Open an issue on GitHub

## 🔄 Roadmap

- [ ] Real AI model integration
- [ ] Email notifications
- [ ] Push notifications
- [ ] Mobile app API optimization
- [ ] Advanced analytics
- [ ] Multi-language support
- [ ] API versioning
- [ ] WebSocket real-time updates
