const pool = require('../src/config/db');
pool.query("SELECT full_name, email, role FROM users WHERE role = 'admin'").then(res => {
  console.table(res.rows);
  process.exit(0);
}).catch(err => {
  console.error(err);
  process.exit(1);
});
