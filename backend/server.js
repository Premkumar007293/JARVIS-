const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const commandRoutes = require('./routes/commandRoutes');

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000'],
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());

// Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'online', message: 'Jarvis systems functional.' });
});

// Routes
app.use('/auth', require('./routes/authRoutes'));
app.use('/command', commandRoutes);

// Error Handling Middleware
app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Jarvis Backend running on port ${PORT}`);
});
