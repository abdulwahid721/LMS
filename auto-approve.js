const pool = require('./src/config/db');

const API_URL = 'http://localhost:5000/api';

async function approveTransactionForUser() {
  try {
    console.log('Logging in as Admin...');
    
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
    console.log('Successfully logged in as admin!');

    const transactionId = '982cf460-8a49-4dd6-9b05-9f3d972b69e1';
    console.log(`Approving transaction: ${transactionId}...`);

    // Approve the transaction
    res = await fetch(`${API_URL}/transactions/${transactionId}/approve`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      }
    });

    if (!res.ok) throw new Error(`Approval failed: ${await res.text()}`);
    const data = await res.json();
    console.log('\n--- SUCCESS! ---');
    console.log(data);

  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    pool.end();
  }
}

approveTransactionForUser();
