const url = 'https://icmklsippkshpmeslubj.supabase.co/auth/v1/signup';
const key = 'sb_publishable_7In1hor87ZJq_D0Myy2Z-g_LUgZ4hdT';

fetch(url, {
  method: 'POST',
  headers: {
    'apikey': key,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ email: 'test999@test.com', password: 'password123' })
})
.then(res => res.text().then(text => console.log('Status:', res.status, 'Body:', text)))
.catch(err => console.error(err));
