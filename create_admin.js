const newAdmin = {
  full_name: process.argv[2] || 'New Admin',
  national_id: process.argv[3] || 'NID' + Math.floor(Math.random() * 1000000),
  phone: process.argv[4] || '0900000000',
  email: process.argv[5] || 'newadmin@example.com',
  password: process.argv[6] || 'password123',
  role: 'admin'
};

console.log('Creating admin with:', newAdmin.email);

fetch('http://localhost:5000/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(newAdmin)
})
  .then(res => res.json())
  .then(data => {
    if (data.error) {
      console.error('Failed to create admin:', data.error);
    } else {
      console.log('Successfully created admin!');
      console.log('Token:', data.token);
    }
  })
  .catch(err => console.error('Error:', err.message));
