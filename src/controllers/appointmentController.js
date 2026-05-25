const pool = require('../config/db');
const { logAudit } = require('../middleware/audit');

// Get all appointments
exports.getAllAppointments = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT a.*, u.full_name as staff_name, c.case_number 
      FROM appointments a
      LEFT JOIN users u ON a.staff_id = u.id
      LEFT JOIN cases c ON a.case_id = c.id
      ORDER BY a.appointment_date DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Create appointment
exports.createAppointment = async (req, res) => {
  const { case_id, staff_id, appointment_date, duration, location, purpose, notes } = req.body;
  const appointment_number = `APP-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

  try {
    // 1. Check for double-booking
    const conflict = await pool.query(
      `SELECT 1 FROM appointments 
       WHERE staff_id = $1 
       AND status = 'Scheduled'
       AND appointment_date BETWEEN $2::timestamp - interval '1 minute' * $3 AND $2::timestamp + interval '1 minute' * $3`,
      [staff_id, appointment_date, duration]
    );

    if (conflict.rows.length > 0) {
      return res.status(400).json({ error: 'Staff member is already booked at this time' });
    }

    // 2. Get citizen info from case
    const caseInfo = await pool.query('SELECT owner_name, phone_number FROM cases WHERE id = $1', [case_id]);
    const { owner_name, phone_number } = caseInfo.rows[0];

    // 3. Insert appointment
    const result = await pool.query(
      `INSERT INTO appointments (appointment_number, case_id, citizen_name, citizen_phone, staff_id, appointment_date, duration, location, purpose, notes, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [appointment_number, case_id, owner_name, phone_number, staff_id, appointment_date, duration, location, purpose, notes, req.user.id]
    );

    const newApp = result.rows[0];

    // Log to case history
    await pool.query(
      'INSERT INTO case_history (case_id, action, user_id, details) VALUES ($1, $2, $3, $4)',
      [case_id, `Appointment scheduled: ${appointment_number}`, req.user.id, { appointment_id: newApp.id, date: appointment_date }]
    );

    // Audit log
    await logAudit(req.user.id, 'INSERT', 'appointments', newApp.id, null, newApp, req.ip, req.headers['user-agent']);

    res.status(201).json(newApp);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update status
exports.updateStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const oldResult = await pool.query('SELECT * FROM appointments WHERE id = $1', [id]);
    const result = await pool.query(
      'UPDATE appointments SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );
    const updatedApp = result.rows[0];

    // Log to case history
    await pool.query(
      'INSERT INTO case_history (case_id, action, user_id, details) VALUES ($1, $2, $3, $4)',
      [updatedApp.case_id, `Appointment ${updatedApp.appointment_number} status changed to ${status}`, req.user.id, { old_status: oldResult.rows[0].status, new_status: status }]
    );

    res.json(updatedApp);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
