const { Pool } = require('pg');
const path = require('path');

// Read the root .env when running Node directly.
// Docker and Cloud Run supply environment variables themselves.
require('dotenv').config({
  path: path.join(__dirname, '..', '.env')
});

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'recipe_api',
  max: 5
});

pool.on('error', error => {
  console.error('Unexpected database connection error:', error);
});

module.exports = pool;