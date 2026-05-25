const API_URL = 'http://localhost:5000/api';

async function fetchAuditLogsFromAPI() {
  try {
    // Login as the System Admin to get a fresh token
    let res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: "sysadmin@ddu.edu.et",
        password: "admin123"
      })
    });
    
    if (!res.ok) throw new Error(`Login failed: ${await res.text()}`);
    const loginData = await res.json();
    const token = loginData.token;

    // Fetch the logs from the API
    res = await fetch(`${API_URL}/audit-logs?limit=5`, {
      method: 'GET',
      headers: { 
        'Authorization': `Bearer ${token}` 
      }
    });

    if (!res.ok) throw new Error(`Fetch logs failed: ${await res.text()}`);
    const logs = await res.json();
    
    console.log(JSON.stringify(logs, null, 2));

  } catch (err) {
    console.error('Error:', err.message);
  }
}

fetchAuditLogsFromAPI();
