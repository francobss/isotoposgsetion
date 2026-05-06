import bcrypt from 'bcrypt';

const password = 'Admin123!';
const hash = await bcrypt.hash(password, 10);

console.log('Password:', password);
console.log('Hash:', hash);
console.log('\nSQL para actualizar:');
console.log(`UPDATE users SET password_hash = '${hash}' WHERE email = 'admin@isotopos.com';`);
