const pool = require('../src/config/db');

async function checkConstraints() {
  try {
    const res = await pool.query(`
      SELECT conname, pg_get_constraintdef(c.oid) 
      FROM pg_constraint c 
      JOIN pg_class t ON t.oid = c.conrelid 
      WHERE t.relname = 'cases'
    `);
    console.log('Cases Constraints:');
    res.rows.forEach(r => console.log(`${r.conname}: ${r.pg_get_constraintdef}`));
  } catch (err) {
    console.error(err);
  } finally {
    process.exit();
  }
}

checkConstraints();
