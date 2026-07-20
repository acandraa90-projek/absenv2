const fs = require('fs');
const files = [
  'src/pages/admin/absensi.js', 
  'src/pages/admin/siswa.js', 
  'src/pages/admin/dashboard.js', 
  'src/components/AdminLayout.js', 
  'src/pages/admin/company.js'
];

files.forEach(f => {
  if (fs.existsSync(f)) {
    let content = fs.readFileSync(f, 'utf8');
    // Replace literal backslash followed by $ with just $
    content = content.replace(/\\\$/g, '$');
    // Replace literal backslash followed by backtick with just backtick
    content = content.replace(/\\`/g, '`');
    fs.writeFileSync(f, content);
    console.log('Fixed', f);
  }
});
