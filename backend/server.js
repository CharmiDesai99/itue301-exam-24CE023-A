require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');
const registerNotificationListener = require('./listeners/notificationListener');
const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');

const app = express();

// Register EventEmitter listener on startup
registerNotificationListener();

// Middleware order: requestLogger -> express.json() -> routes -> 404 -> error handler
app.use(requestLogger);
app.use(
  cors({
    origin: true,
    exposedHeaders: ['X-Cache'],
  })
);
app.use(express.json());

// Health check
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'SwiftParcel API',
    studentId: '24CE023',
    status: 'ok',
  });
});

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`SwiftParcel backend running on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start server due to MongoDB connection error:', err.message);
      process.exit(1);
    });
}

module.exports = app;
