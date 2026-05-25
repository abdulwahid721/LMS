const pool = require('../src/config/db');

async function fixSchema() {
  try {
    console.log('Adding details column to case_history...');
    await pool.query('ALTER TABLE case_history ADD COLUMN IF NOT EXISTS details JSONB');
    console.log('Schema updated successfully!');
  } catch (err) {
    console.error('Failed to update schema:', err.message);
  } finally {
    process.exit();
  }
}

fixSchema();
