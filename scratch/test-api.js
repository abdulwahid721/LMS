async function testApi() {
  try {
    // 1. Login
    const loginRes = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@example.com', password: 'password123' })
    });
    const loginData = await loginRes.json();
    const token = loginData.token;
    console.log('Login successful');

    // 2. Fetch parcels
    const parcelsRes = await fetch('http://localhost:5000/api/parcels', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const parcelsData = await parcelsRes.json();
    console.log('Parcels:', parcelsData);

    // 3. Fetch users
    const usersRes = await fetch('http://localhost:5000/api/auth/users', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const usersData = await usersRes.json();
    console.log('Users count:', usersData.length);

    // 4. Fetch cases
    const casesRes = await fetch('http://localhost:5000/api/cases', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const casesData = await casesRes.json();
    console.log('Cases count:', casesData.length || casesData);

  } catch (err) {
    console.error('Error:', err);
  }
}

testApi();
