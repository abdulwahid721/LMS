const http = require('http');

const loginData = JSON.stringify({
  email: 'sysadmin@ddu.edu.et',
  password: 'admin123'
});

const makeRequest = (options, data = null) => {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => resolve({ statusCode: res.statusCode, body: body ? JSON.parse(body) : {} }));
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
};

async function test() {
  try {
    const loginRes = await makeRequest({
      hostname: 'localhost', port: 5000, path: '/api/auth/login', method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': loginData.length }
    }, loginData);
    
    const token = loginRes.body.token;
    
    const caseData = JSON.stringify({
      parcel_id: 'a9aca60b-155a-4c7e-875c-ff92f84cd01a',
      to_owner_id: '13da4662-5dd8-46ea-8cb9-bbc1ddc2d174', // citizen
      case_type: 'Land Transfer',
      owner_name: 'Test Creation',
      phone_number: '0911223344',
      priority: 'Medium'
    });

    const createRes = await makeRequest({
      hostname: 'localhost', port: 5000, path: '/api/cases', method: 'POST',
      headers: { 
        'Content-Type': 'application/json', 
        'Content-Length': caseData.length,
        'Authorization': `Bearer ${token}`
      }
    }, caseData);

    console.log('Create Status:', createRes.statusCode);
    console.log('Create Body:', createRes.body);
  } catch (err) {
    console.error('Test error:', err);
  }
}

test();
