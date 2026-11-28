import dotenv from 'dotenv';
dotenv.config();

export const ENV = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/fish_hunter_db',
  JWT_SECRET: process.env.JWT_SECRET || 'super_secret_fish_hunter_jwt_key_2026_cis045',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  FISH_API_BASE_URL: process.env.FISH_API_BASE_URL || 'https://marcconrad.com/uob/fish/api.php'
};
