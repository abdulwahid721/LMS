const pool = require('./src/config/db');

const API_URL = 'http://localhost:5000/api';

async function testAuditFlow() {
  try {
    console.log('Testing Audit Logging Flow...');

    // 1. Register admin
    const email = `admin_${Date.now()}@test.com`;
    let res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: "Test Admin",
        national_id: `ADMIN_${Date.now()}`,
        phone: "0999999999",
        email: email,
        password: "password123",
        role: "admin"
      })
    });
    if (!res.ok) throw new Error(`Register failed: ${await res.text()}`);
    console.log('Registered admin user');

    // 2. Login admin
    res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: email,
        password: "password123"
      })
    });
    if (!res.ok) throw new Error(`Login failed: ${await res.text()}`);
    const loginData = await res.json();
    const token = loginData.token;
    console.log('Logged in admin user');

    const headers = { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}` 
    };

    // 3. Create parcel
    res = await fetch(`${API_URL}/parcels`, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({
        parcel_number: `PARCEL_${Date.now()}`,
        owner_id: loginData.user.id,
        location_address: "Test Address",
        area_sq_meters: 100,
        land_use_type: "residential",
        lease_start_date: "2025-01-01",
        lease_end_date: "2035-01-01",
        geom: {
          type: "Polygon",
          coordinates: [[[42.1, 9.6], [42.11, 9.6], [42.11, 9.61], [42.1, 9.61], [42.1, 9.6]]]
        }
      })
    });
    if (!res.ok) throw new Error(`Create parcel failed: ${await res.text()}`);
    const parcelData = await res.json();
    const parcelId = parcelData.id;
    console.log(`Created parcel with ID: ${parcelId}`);

    // 4. Update parcel
    res = await fetch(`${API_URL}/parcels/${parcelId}`, {
      method: 'PUT',
      headers: headers,
      body: JSON.stringify({
        area_sq_meters: 200,
        location_address: "Updated Test Address"
      })
    });
    if (!res.ok) throw new Error(`Update parcel failed: ${await res.text()}`);
    console.log('Updated parcel');

    // 5. Delete/Archive parcel
    res = await fetch(`${API_URL}/parcels/${parcelId}`, {
      method: 'DELETE',
      headers: headers
    });
    if (!res.ok) throw new Error(`Archive parcel failed: ${await res.text()}`);
    console.log('Archived parcel');

    // 6. Fetch audit logs via API
    res = await fetch(`${API_URL}/audit-logs`, {
      headers: headers
    });
    if (!res.ok) throw new Error(`Fetch logs failed: ${await res.text()}`);
    const logs = await res.json();
    console.log('\nAudit logs from API endpoint (first 3):');
    console.log(JSON.stringify(logs.slice(0, 3), null, 2));

  } catch (err) {
    console.error('Error during test:', err.message);
  } finally {
    pool.end();
  }
}

testAuditFlow();
