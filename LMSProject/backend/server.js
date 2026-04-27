const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const { setMongoAvailable } = require('./dbState');
require('dotenv').config();

const app = express();
const mongoUri = process.env.MONGO_URI;
const mongoDbName = process.env.MONGO_DB_NAME || 'SkillBridgeDB';
const useMongo = process.env.STORAGE_MODE === 'mongo';

mongoose.set('bufferCommands', false);

app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

if (useMongo) {
  mongoose.connect(mongoUri, {
    dbName: mongoDbName,
    bufferCommands: false,
    serverApi: {
      version: '1',
      strict: true,
      deprecationErrors: true,
    },
    family: 4,
    serverSelectionTimeoutMS: 10000,
  })
    .then(() => {
      setMongoAvailable(true);
      console.log(`SkillBridge database connected to ${mongoDbName}.`);
    })
    .catch((err) => {
      setMongoAvailable(false);
      console.error('MongoDB connection failed. Using local JSON storage instead.');
      console.error(err.message);
    });
} else {
  setMongoAvailable(false);
  console.log('SkillBridge is using local JSON storage.');
}

const quizRoutes = require('./quizRoutes');
const contentRoutes = require('./Content');

app.use('/api/quizzes', quizRoutes);
app.use('/api/content', contentRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`SkillBridge server running on http://localhost:${PORT}`);
});
