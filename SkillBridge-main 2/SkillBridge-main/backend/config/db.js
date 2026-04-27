import { MongoClient, ServerApiVersion } from 'mongodb';

let client;
let database;

// Connect to MongoDB once and reuse the same connection everywhere.
export const connectToDatabase = async () => {
  if (database) {
    return database;
  }

  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB_NAME;

  if (!uri) {
    throw new Error('MONGODB_URI is missing from the environment variables.');
  }

  if (!dbName) {
    throw new Error('MONGODB_DB_NAME is missing from the environment variables.');
  }

  client = new MongoClient(uri, {
    serverApi: {
      version: ServerApiVersion.v1,
      strict: true,
      deprecationErrors: true
    }
  });

  await client.connect();
  database = client.db(dbName);

  // Create a unique index so the same email cannot be registered twice.
  await database.collection('users').createIndex({ email: 1 }, { unique: true });

  console.log(`MongoDB connected to database: ${dbName}`);

  return database;
};

// Give route files access to the connected database instance.
export const getDb = () => {
  if (!database) {
    throw new Error('Database has not been connected yet.');
  }

  return database;
};

export const isDatabaseConnected = () => Boolean(database);

// Optional cleanup helper for future use or graceful shutdown.
export const closeDatabaseConnection = async () => {
  if (client) {
    await client.close();
    client = null;
    database = null;
  }
};
