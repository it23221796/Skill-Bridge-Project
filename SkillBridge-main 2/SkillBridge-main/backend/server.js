import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectToDatabase, isDatabaseConnected } from './config/db.js';
import authRoutes from './routes/authRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Enable CORS so the frontend can call this API from a different port.
app.use(cors());

// Parse incoming JSON request bodies.
app.use(express.json());

// Simple health route to quickly check server and database status.
app.get('/api/health', (req, res) => {
  res.json({
    message: 'Server is running',
    database: isDatabaseConnected() ? 'connected' : 'disconnected'
  });
});

// Mount all authentication routes under /api/auth.
app.use('/api/auth', authRoutes);

// Connect to MongoDB first, then start the Express server.
const startServer = async () => {
  try {
    await connectToDatabase();
    console.log(`API ready at http://localhost:${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/api/health`);

    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start backend:', error.message);
    process.exit(1);
  }
};

startServer();
