import mongoose from 'mongoose';

/**
 * Connect to MongoDB Atlas using MONGO_URI from environment variables.
 * Uses a short serverSelectionTimeoutMS so connection problems fail fast
 * with a clear, beginner-friendly message instead of hanging.
 */
export async function connectDB() {
  const uri = process.env.MONGO_URI;

  if (!uri || uri.includes('<username>') || uri.includes('<password>') || uri.includes('<cluster>')) {
    console.error('[DB] MONGO_URI is missing or still contains placeholder values.');
    console.error('[DB] Copy server/.env.example to server/.env and paste your real MongoDB Atlas URI.');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
    });
    console.log(`[DB] Connected to MongoDB Atlas (${mongoose.connection.name})`);
  } catch (err) {
    const msg = err?.message || '';
    console.error('[DB] Failed to connect to MongoDB Atlas.');

    // Help diagnose the three most common Atlas setup errors without printing secrets
    if (msg.includes('bad auth') || msg.includes('Authentication failed')) {
      console.error('[DB] Reason: Wrong database username or password. Check Database Access in MongoDB Atlas.');
    } else if (
      msg.includes('IP') ||
      msg.includes('whitelist') ||
      msg.includes('ECONNREFUSED') ||
      err?.name === 'MongooseServerSelectionError'
    ) {
      console.error(
        '[DB] Reason: Cannot reach the Atlas cluster. Check Network Access (add your current IP) and internet connection.'
      );
    } else if (msg.includes('Invalid scheme') || msg.includes('Invalid connection string')) {
      console.error('[DB] Reason: Malformed MONGO_URI. It should start with mongodb+srv://');
    } else {
      console.error(`[DB] Details: ${msg}`);
    }

    process.exit(1);
  }
}
