# Fitness Tracker - Backend Setup Guide

## Prerequisites

1. **Node.js** (v14 or higher)
2. **MongoDB** (local installation or MongoDB Atlas)
3. **npm** or **yarn**

## Backend Setup

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. MongoDB Setup

#### Option A: Local MongoDB
1. Install MongoDB locally
2. Start MongoDB service
3. The app will connect to `mongodb://localhost:27017/fitnesstracker`

#### Option B: MongoDB Atlas (Cloud)
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get your connection string
4. Update the `MONGODB_URI` in `backend/config.js`

### 3. Environment Variables

Create a `.env` file in the backend directory:

```env
PORT=4000
MONGODB_URI=mongodb://localhost:27017/fitnesstracker
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

### 4. Start the Backend Server

```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start
```

The backend will be available at `http://localhost:4000`

## Frontend Setup

### 1. Install Dependencies

```bash
# From the root directory
npm install
```

### 2. Start the Frontend

```bash
npm start
```

The frontend will be available at `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user (requires auth)

### Tasks
- `POST /api/tasks/complete` - Complete a task
- `GET /api/tasks/completed` - Get completed tasks

### Workouts
- `POST /api/workouts` - Add workout
- `GET /api/workouts` - Get workouts

### Nutrition
- `POST /api/nutrition` - Add nutrition entry
- `GET /api/nutrition` - Get nutrition entries

### User Profile
- `PUT /api/user/profile` - Update user profile

## Database Schema

### User
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  height: Number,
  weight: Number,
  createdAt: Date
}
```

### Task
```javascript
{
  userId: ObjectId,
  taskId: String,
  title: String,
  category: String,
  completedAt: Date
}
```

### Workout
```javascript
{
  userId: ObjectId,
  type: String,
  duration: Number,
  calories: Number,
  notes: String,
  createdAt: Date
}
```

### Nutrition
```javascript
{
  userId: ObjectId,
  food: String,
  calories: Number,
  protein: Number,
  carbs: Number,
  fat: Number,
  createdAt: Date
}
```

## Features

✅ **User Authentication** - Signup/Login with JWT tokens
✅ **BMI-based Tasks** - Dynamic tasks based on user's BMI
✅ **Task Completion** - Track and save completed tasks
✅ **Workout Logging** - Log workouts with details
✅ **Nutrition Tracking** - Track meals and nutritional data
✅ **Data Persistence** - All data stored in MongoDB
✅ **Real-time Updates** - Frontend updates with API data

## Troubleshooting

### Backend Issues
1. **MongoDB Connection Error**: Check if MongoDB is running
2. **Port Already in Use**: Change PORT in config.js
3. **JWT Secret Error**: Set a strong JWT_SECRET in environment

### Frontend Issues
1. **API Connection Error**: Ensure backend is running on port 4000
2. **CORS Error**: Backend has CORS enabled for localhost:3000
3. **Authentication Error**: Check if JWT token is valid

## Development Tips

1. Use `npm run dev` for backend development (auto-restart)
2. Check browser console for API errors
3. Use MongoDB Compass to view database data
4. Test API endpoints with Postman or similar tools

## Production Deployment

1. Set strong JWT_SECRET
2. Use environment variables for all sensitive data
3. Enable HTTPS
4. Use MongoDB Atlas for production database
5. Set up proper CORS for production domain
