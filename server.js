
// Load environment variables
require('dotenv').config();

// Import required packages
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { errorHandler, requestLogger } = require('./middleware/errorMiddleware');
const authRoutes = require('./routes/authRoutes');
const challengeRoutes = require('./routes/challengeRoutes');

// Create Express app
const app = express();

// ===== SETUP MIDDLEWARE =====
app.use(requestLogger);        // Log incoming requests
app.use(cors());               // Enable CORS
app.use(express.json());       // Parse JSON

// ===== BASE ROUTE =====
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to Fitness Challenge Tracker API',
    version: '1.0.0',
  });
});

// ===== API ROUTES =====
app.use('/api/auth', authRoutes);
app.use('/api/challenges', challengeRoutes);

// ===== 404 HANDLER =====
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// ===== ERROR HANDLER =====
app.use(errorHandler);

// ===== START SERVER =====
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();  // Connect to MongoDB

    app.listen(PORT, () => {
      console.log('');
      console.log('🏋️  FITNESS CHALLENGE TRACKER API - RUNNING 🏋️');
      console.log(`📍 Server: http://localhost:${PORT}`);
      console.log('');
    });
  } catch (error) {
    console.error('❌ Server Error:', error.message);
    process.exit(1);
  }
};

startServer();

// Handle unexpected errors
process.on('unhandledRejection', (error) => {
  console.error('❌ Unhandled Error:', error);
  process.exit(1);
});
