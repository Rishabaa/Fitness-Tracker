const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const usersRoutes = require('./routes/users');
const workoutsRoutes = require('./routes/workouts');
const goalsRoutes = require('./routes/goals');
const nutritionRoutes = require('./routes/nutrition');
const moodRoutes = require('./routes/mood');
const waterRoutes = require('./routes/water');
const dailyTasksRoutes = require('./routes/dailyTasks');
const achievementsRoutes = require('./routes/achievements');
const completedTasksRoutes = require('./routes/completedTasks');
const streaksRoutes = require('./routes/streaks');
const { connectMongo } = require('./utils/mongo');

const app = express();

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/workouts', workoutsRoutes);
app.use('/api/goals', goalsRoutes);
app.use('/api/nutrition', nutritionRoutes);
app.use('/api/mood', moodRoutes);
app.use('/api/water', waterRoutes);
app.use('/api/daily-tasks', dailyTasksRoutes);
app.use('/api/achievements', achievementsRoutes);
app.use('/api/completed-tasks', completedTasksRoutes);
app.use('/api/streaks', streaksRoutes);

const PORT = process.env.PORT || 4000;

connectMongo(process.env.MONGODB_URI)
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server listening on http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('Mongo connection error', err);
        process.exit(1);
    });


