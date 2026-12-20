import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import app from './app.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

async function startServer() {
  if (!process.env.JWT_SECRET || !process.env.TOKEN_SECRET) {
    console.error('[Server] Missing JWT_SECRET or TOKEN_SECRET in server/.env');
    console.error('[Server] Copy server/.env.example to server/.env and fill in all values.');
    process.exit(1);
  }

  await connectDB();

  app.listen(PORT, () => {
    console.log(`[Server] API running at http://localhost:${PORT}`);
    console.log(`[Server] Accepting requests from ${process.env.CLIENT_URL || 'http://localhost:5173'}`);
  });
}

startServer();
