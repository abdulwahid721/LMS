const pool = require('./src/config/db');
const bcrypt = require('bcryptjs');

async function seedData() {
  try {
    console.log('Seeding data...');
    
    // 1. Insert Users
    const passwordHash = await bcrypt.hash('password123', 10);
    
    const userResult = await pool.query(`
      INSERT INTO users (full_name, national_id, phone, email, password_hash, role)
      VALUES 
        ('John Doe', 'NID12345678', '0911223344', 'john.doe@example.com', $1, 'citizen'),
        ('Jane Smith', 'NID87654321', '0922334455', 'jane.smith@example.com', $1, 'land_officer'),
        ('Admin User', 'NID11111111', '0933445566', 'admin@example.com', $1, 'admin')
      ON CONFLICT (email) DO NOTHING
      RETURNING id, full_name;
    `, [passwordHash]);

    console.log(`Inserted ${userResult.rowCount} users.`);

    // We need at least one user ID to assign parcels to
    const allUsers = await pool.query('SELECT id FROM users LIMIT 1');
    const ownerId = allUsers.rows[0].id;

    // 2. Insert Parcels
    const parcelResult = await pool.query(`
      INSERT INTO parcels (parcel_number, owner_id, location_address, area_sq_meters, land_use_type, lease_start_date, lease_end_date, geom, status)
      VALUES 
        ('P-1001', $1, 'Bole, Addis Ababa', 500, 'residential', '2020-01-01', '2119-12-31', ST_SetSRID(ST_GeomFromGeoJSON('{"type":"Polygon","coordinates":[[[38.74,-9.03],[38.75,-9.03],[38.75,-9.02],[38.74,-9.02],[38.74,-9.03]]]}'), 4326), 'active'),
        ('P-1002', $1, 'Kazanchis, Addis Ababa', 1200, 'commercial', '2015-05-10', '2114-05-09', ST_SetSRID(ST_GeomFromGeoJSON('{"type":"Polygon","coordinates":[[[38.76,-9.01],[38.77,-9.01],[38.77,-9.00],[38.76,-9.00],[38.76,-9.01]]]}'), 4326), 'active')
      ON CONFLICT (parcel_number) DO NOTHING
      RETURNING id, parcel_number;
    `, [ownerId]);

    console.log(`Inserted ${parcelResult.rowCount} parcels.`);

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding data:', err);
    process.exit(1);
  }
}

seedData();
