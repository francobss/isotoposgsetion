// Probar conexión exactamente como database.js
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

console.log('🔌 Probando conexión exactamente como database.js...\n');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'isotopos',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true
});

console.log('📋 Configuración del pool:');
console.log(`   host: ${process.env.DB_HOST || 'localhost'}`);
console.log(`   port: ${process.env.DB_PORT || 3306}`);
console.log(`   user: ${process.env.DB_USER || 'root'}`);
console.log(`   password: ${process.env.DB_PASSWORD || ''}`);
console.log(`   database: ${process.env.DB_NAME || 'isotopos'}`);

console.log('\n🔍 Intentando conectar...\n');

pool.getConnection()
  .then(connection => {
    console.log('✅ Conexión a MySQL exitosa');
    connection.release();
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ Error conectando a MySQL:', err.message);
    console.error('\n📝 Detalles del error:', err.code);
    process.exit(1);
  });
