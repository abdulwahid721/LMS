const pool = require('./src/config/db');

async function testAuditLogs() {
  try {
    const res = await pool.query('SELECT COUNT(*) FROM audit_logs');
    console.log(`Current audit logs count: ${res.rows[0].count}`);

    const logs = await pool.query('SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 5');
    console.log('Recent audit logs:', logs.rows);
  } catch (err) {
    console.error('Error fetching audit logs:', err);
  } finally {
    pool.end();
  }
}

testAuditLogs();
