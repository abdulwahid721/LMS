const pool = require('./src/config/db');

async function showAuditLogs() {
  try {
    const res = await pool.query(`
      SELECT 
        a.action, 
        a.table_name, 
        a.record_id,
        u.full_name as user,
        a.timestamp,
        a.old_data,
        a.new_data
      FROM audit_logs a
      LEFT JOIN users u ON a.user_id = u.id
      ORDER BY a.timestamp DESC 
      LIMIT 3
    `);

    console.log('\n--- LATEST AUDIT LOGS ---');
    res.rows.forEach(log => {
      console.log(`\nAction: ${log.action} on table '${log.table_name}'`);
      console.log(`User: ${log.user}`);
      console.log(`Time: ${log.timestamp}`);
      
      if (log.table_name === 'parcels' && log.action === 'UPDATE') {
        console.log(`\nChanges:`);
        console.log(`  Old Owner ID: ${log.old_data.owner_id}`);
        console.log(`  New Owner ID: ${log.new_data.owner_id}`);
      } else if (log.table_name === 'transactions' && log.action === 'UPDATE') {
        console.log(`\nChanges:`);
        console.log(`  Old Status: ${log.old_data.approval_status}`);
        console.log(`  New Status: ${log.new_data.approval_status}`);
      }
    });

  } catch (err) {
    console.error('Error fetching logs:', err);
  } finally {
    pool.end();
  }
}

showAuditLogs();
