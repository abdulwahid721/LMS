require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./src/config/db');
const authRoutes = require('./src/routes/authRoutes');
const parcelRoutes = require('./src/routes/parcelRoutes');   // moved up

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT postgis_version()');
    res.json({ status: 'OK', postgis: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/parcels', parcelRoutes);   // must come before app.listen

const caseRoutes = require('./src/routes/caseRoutes');
const appointmentRoutes = require('./src/routes/appointmentRoutes');
const auditRoutes = require('./src/routes/auditRoutes');
const path = require('path');

app.use('/api/cases', caseRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/audit-logs', auditRoutes);
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));