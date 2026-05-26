import http from 'http';

const loginData = JSON.stringify({
  email: "nimrahshahid744@gmail.com",
  password: "AIresume@2026!"
});

const loginOptions = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': loginData.length
  }
};

const req = http.request(loginOptions, (res) => {
  let body = '';
  res.on('data', (d) => body += d);
  res.on('end', () => {
    const data = JSON.parse(body);
    const token = data.token;
    console.log('Login successful, token obtained');
    
    // Now test the update plan API
    const updateData = JSON.stringify({ plan: 'pro' });
    const userId = '69ff2a2b7fc6bf852bb5ea73';
    const updateOptions = {
      hostname: 'localhost',
      port: 3000,
      path: `/api/admin/users/${userId}/plan`,
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': updateData.length,
        'Authorization': `Bearer ${token}`
      }
    };
    
    const updateReq = http.request(updateOptions, (updateRes) => {
      console.log(`Update Status Code: ${updateRes.statusCode}`);
      let updateBody = '';
      updateRes.on('data', (ud) => updateBody += ud);
      updateRes.on('end', () => {
        console.log('Update Response Body:', updateBody);
      });
    });
    
    updateReq.on('error', (e) => console.error('Update Error:', e));
    updateReq.write(updateData);
    updateReq.end();
  });
});

req.on('error', (error) => {
  console.error('Login Error:', error);
});

req.write(loginData);
req.end();
