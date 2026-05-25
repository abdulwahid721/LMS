const pool = require('../config/db');

const logAudit = async (userId, action, tableName, recordId, oldData = null, newData = null, ipAddress = null, userAgent = null) => {
  try {
    await pool.query(
      `INSERT INTO audit_logs (user_id, action, table_name, record_id, old_data, new_data, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [userId, action, tableName, recordId, oldData, newData, ipAddress, userAgent]
    );
  } catch (err) {
    console.error('Audit log failed:', err);
  }
};

module.exports = logAudit;