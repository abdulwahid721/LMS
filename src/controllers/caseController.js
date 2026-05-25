const pool = require('../config/db');
const logAudit = require('../middleware/audit');

// Get tasks assigned to the current user
exports.getMyTasks = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT t.*, c.case_number, c.case_type, p.parcel_number
      FROM tasks t
      JOIN cases c ON t.case_id = c.id
      LEFT JOIN parcels p ON c.parcel_id = p.id
      WHERE t.assigned_to = $1
      ORDER BY t.created_at ASC
    `, [req.user.id]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get all cases
exports.getAllCases = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT c.*, u.full_name as assigned_to_name, p.parcel_number 
      FROM cases c
      LEFT JOIN users u ON c.assigned_to = u.id
      LEFT JOIN parcels p ON c.parcel_id = p.id
      ORDER BY c.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get case by ID
exports.getCaseById = async (req, res) => {
  const { id } = req.params;
  try {
    const caseResult = await pool.query('SELECT * FROM cases WHERE id = $1', [id]);
    if (caseResult.rows.length === 0) return res.status(404).json({ error: 'Case not found' });

    const tasksResult = await pool.query('SELECT * FROM tasks WHERE case_id = $1 ORDER BY created_at ASC', [id]);
    const docsResult = await pool.query('SELECT * FROM documents WHERE case_id = $1 ORDER BY uploaded_at DESC', [id]);
    const historyResult = await pool.query('SELECT * FROM case_history WHERE case_id = $1 ORDER BY created_at DESC', [id]);

    res.json({
      ...caseResult.rows[0],
      tasks: tasksResult.rows,
      documents: docsResult.rows,
      history: historyResult.rows
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Create a new case
exports.createCase = async (req, res) => {
  const { parcel_id, to_owner_id, case_type, owner_name, phone_number, priority } = req.body;
  const case_number = `CASE-${Date.now()}`;
  
  try {
    const result = await pool.query(
      `INSERT INTO cases (parcel_id, from_owner_id, to_owner_id, case_type, owner_name, phone_number, priority, case_number, case_status)
       VALUES ($1, (SELECT owner_id FROM parcels WHERE id = $1), $2, $3, $4, $5, $6, $7, 'pending')
       RETURNING *`,
      [parcel_id, to_owner_id, case_type, owner_name, phone_number, priority, case_number]
    );

    const newCase = result.rows[0];

    // Log to case history
    await pool.query(
      'INSERT INTO case_history (case_id, action, user_id, details) VALUES ($1, $2, $3, $4)',
      [newCase.id, 'Case Created', req.user.id, JSON.stringify(newCase)]
    );

    // Audit log
    await logAudit(req.user.id, 'INSERT', 'cases', newCase.id, null, newCase, req.ip, req.headers['user-agent']);

    res.status(201).json(newCase);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get tasks assigned to current user
exports.getMyTasks = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT t.*, c.case_number, c.case_type 
       FROM tasks t 
       JOIN cases c ON t.case_id = c.id 
       WHERE t.assigned_to = $1 
       ORDER BY t.created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update case status
exports.updateCaseStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    // Check if all tasks are completed before closing
    if (status === 'completed') {
      const openTasks = await pool.query('SELECT 1 FROM tasks WHERE case_id = $1 AND status != $2', [id, 'Completed']);
      if (openTasks.rows.length > 0) {
        return res.status(400).json({ error: 'Cannot complete case with open tasks' });
      }
    }

    const oldResult = await pool.query('SELECT * FROM cases WHERE id = $1', [id]);
    const result = await pool.query(
      'UPDATE cases SET case_status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      [status, id]
    );

    const updatedCase = result.rows[0];

    // Log history
    await pool.query(
      'INSERT INTO case_history (case_id, action, user_id, details) VALUES ($1, $2, $3, $4)',
      [id, `Status changed to ${status}`, req.user.id, { old_status: oldResult.rows[0].case_status, new_status: status }]
    );

    // Audit log
    await logAudit(req.user.id, 'UPDATE', 'cases', id, oldResult.rows[0], updatedCase, req.ip, req.headers['user-agent']);

    res.json(updatedCase);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Create a task
exports.createTask = async (req, res) => {
  const { case_id, task_name, assigned_to, due_date } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO tasks (case_id, task_name, assigned_to, due_date) VALUES ($1, $2, $3, $4) RETURNING *',
      [case_id, task_name, assigned_to, due_date]
    );
    const newTask = result.rows[0];

    // History
    await pool.query(
      'INSERT INTO case_history (case_id, action, user_id, details) VALUES ($1, $2, $3, $4)',
      [case_id, `Task created: ${task_name}`, req.user.id, { task_id: newTask.id, assigned_to }]
    );

    res.status(201).json(newTask);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update task status
exports.updateTaskStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const result = await pool.query(
      'UPDATE tasks SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );
    const updatedTask = result.rows[0];

    // History
    await pool.query(
      'INSERT INTO case_history (case_id, action, user_id, details) VALUES ($1, $2, $3, $4)',
      [updatedTask.case_id, `Task ${updatedTask.task_name} marked as ${status}`, req.user.id, { task_id: id }]
    );

    res.json(updatedTask);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Upload document
exports.uploadDocument = async (req, res) => {
  const { case_id, document_type } = req.body;
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const file_url = `/uploads/${req.file.filename}`;
  
  try {
    const result = await pool.query(
      'INSERT INTO documents (case_id, document_type, file_url) VALUES ($1, $2, $3) RETURNING *',
      [case_id, document_type, file_url]
    );
    const newDoc = result.rows[0];

    // History
    await pool.query(
      'INSERT INTO case_history (case_id, action, user_id, details) VALUES ($1, $2, $3, $4)',
      [case_id, `Document uploaded: ${document_type}`, req.user.id, { doc_id: newDoc.id, file_url }]
    );

    res.status(201).json(newDoc);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
