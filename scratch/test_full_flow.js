const http = require('http');

const loginData = JSON.stringify({
  email: 'sysadmin@ddu.edu.et',
  password: 'admin123'
});

const loginOptions = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': loginData.length
  }
};

const makeRequest = (options, data = null) => {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => resolve({ statusCode: res.statusCode, body: JSON.parse(body) }));
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
};

async function test() {
  try {
    console.log('Logging in...');
    const loginRes = await makeRequest(loginOptions, loginData);
    console.log('Login Status:', loginRes.statusCode);
    if (loginRes.statusCode !== 200) {
      console.log('Login failed:', loginRes.body);
      return;
    }
    const token = loginRes.body.token;
    console.log('Token obtained');

    console.log('Fetching cases...');
    const casesOptions = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/cases',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    };
    const casesRes = await makeRequest(casesOptions);
    console.log('Cases Status:', casesRes.statusCode);
    console.log('Cases Body:', casesRes.body);
  } catch (err) {
    console.error('Test error:', err);
  }
}

test();
