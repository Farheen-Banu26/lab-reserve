
import express from 'express';
import cors from 'cors';

const app = express();

// Parse incoming JSON requests
app.use(express.json());

// Allow frontend requests
app.use(cors());

// Backend health-check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'LabReserve API is healthy'
  });
});

// Centralized error handler
app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

export default app;
