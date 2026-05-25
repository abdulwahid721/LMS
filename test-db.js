require('dotenv').config();
const { Pool } = require('pg');
console.log('DB_PASSWORD length:', (process.env.DB_PASSWORD || '').length);
console.log('DB_PASSWORD first char:', (process.env.DB_PASSWORD || '')[0]);
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});
pool.query('SELECT 1')
  .then(() => console.log('✅ Connection successful'))
  .catch(err => console.error('❌ Connection error:', err.message));
  const parcelRoutes = require('./src/routes/parcelRoutes');
app.use('/api/parcels', parcelRoutes);