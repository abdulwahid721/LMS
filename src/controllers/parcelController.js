const pool = require('../config/db');
const logAudit = require('../middleware/audit');

// Create parcel (admin/land_officer)
const createParcel = async (req, res) => {
  const { parcel_number, owner_id, location_address, area_sq_meters, land_use_type, lease_start_date, lease_end_date, geom } = req.body;

  if (!['admin', 'land_officer'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Permission denied' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO parcels 
        (parcel_number, owner_id, location_address, area_sq_meters, land_use_type, lease_start_date, lease_end_date, geom, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, ST_SetSRID(ST_GeomFromGeoJSON($8), 4326), 'active')
       RETURNING *`,
      [parcel_number, owner_id, location_address, area_sq_meters, land_use_type, lease_start_date, lease_end_date, JSON.stringify(geom)]
    );

    // Audit log
    await logAudit(
      req.user.id,
      'INSERT',
      'parcels',
      result.rows[0].id,
      null,
      result.rows[0],
      req.ip,
      req.headers['user-agent']
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// Get all parcels (unchanged)
const getParcels = async (req, res) => {
  const { min_lon, min_lat, max_lon, max_lat, limit = 50, offset = 0 } = req.query;
  let query = `SELECT p.*, u.full_name as owner_name FROM parcels p LEFT JOIN users u ON p.owner_id = u.id WHERE p.status != 'archived'`;
  let params = [];
  if (min_lon && min_lat && max_lon && max_lat) {
    query += ` AND p.geom && ST_MakeEnvelope($1, $2, $3, $4, 4326)`;
    params = [min_lon, min_lat, max_lon, max_lat];
  }
  query += ` ORDER BY p.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
  params.push(limit, offset);
  try {
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// Get single parcel by ID (unchanged)
const getParcelById = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      `SELECT p.*, ST_AsGeoJSON(p.geom) as geojson, u.full_name as owner_name, u.email as owner_email, u.phone as owner_phone, u.national_id as owner_national_id 
       FROM parcels p LEFT JOIN users u ON p.owner_id = u.id 
       WHERE p.id = $1 AND p.status != 'archived'`,
      [id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Parcel not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// Update parcel (admin/land_officer) + audit
const updateParcel = async (req, res) => {
  const { id } = req.params;
  const { parcel_number, owner_id, location_address, area_sq_meters, land_use_type, lease_start_date, lease_end_date, geom, status } = req.body;

  if (!['admin', 'land_officer'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Permission denied' });
  }

  try {
    // Fetch old row before update
    const oldRow = await pool.query('SELECT * FROM parcels WHERE id = $1', [id]);
    if (oldRow.rows.length === 0) return res.status(404).json({ error: 'Parcel not found' });

    const updates = [];
    const values = [];
    let idx = 1;
    if (parcel_number !== undefined) { updates.push(`parcel_number = $${idx++}`); values.push(parcel_number); }
    if (owner_id !== undefined) { updates.push(`owner_id = $${idx++}`); values.push(owner_id); }
    if (location_address !== undefined) { updates.push(`location_address = $${idx++}`); values.push(location_address); }
    if (area_sq_meters !== undefined) { updates.push(`area_sq_meters = $${idx++}`); values.push(area_sq_meters); }
    if (land_use_type !== undefined) { updates.push(`land_use_type = $${idx++}`); values.push(land_use_type); }
    if (lease_start_date !== undefined) { updates.push(`lease_start_date = $${idx++}`); values.push(lease_start_date); }
    if (lease_end_date !== undefined) { updates.push(`lease_end_date = $${idx++}`); values.push(lease_end_date); }
    if (geom !== undefined) { updates.push(`geom = ST_SetSRID(ST_GeomFromGeoJSON($${idx++}), 4326)`); values.push(JSON.stringify(geom)); }
    if (status !== undefined) { updates.push(`status = $${idx++}`); values.push(status); }

    if (updates.length === 0) return res.status(400).json({ error: 'No fields to update' });

    values.push(id);
    const query = `UPDATE parcels SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = $${idx} RETURNING *`;
    const result = await pool.query(query, values);

    if (result.rows.length === 0) return res.status(404).json({ error: 'Parcel not found' });
    const newRow = result.rows[0];

    // Audit log
    await logAudit(
      req.user.id,
      'UPDATE',
      'parcels',
      id,
      oldRow.rows[0],
      newRow,
      req.ip,
      req.headers['user-agent']
    );

    res.json(newRow);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// Archive parcel (admin only) + audit
const deleteParcel = async (req, res) => {
  const { id } = req.params;
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });

  try {
    const oldRow = await pool.query('SELECT * FROM parcels WHERE id = $1', [id]);
    if (oldRow.rows.length === 0) return res.status(404).json({ error: 'Parcel not found' });

    const result = await pool.query(`UPDATE parcels SET status = 'archived', updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *`, [id]);
    const newRow = result.rows[0];

    await logAudit(
      req.user.id,
      'ARCHIVE',
      'parcels',
      id,
      oldRow.rows[0],
      newRow,
      req.ip,
      req.headers['user-agent']
    );

    res.json({ message: 'Parcel archived', parcel: newRow });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = { createParcel, getParcels, getParcelById, updateParcel, deleteParcel };