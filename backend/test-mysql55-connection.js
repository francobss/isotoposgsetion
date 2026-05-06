// Probar conexión con configuración para MySQL 5.5
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

console.log('🔌 Probando conexión compatible con MySQL 5.5.28...\n');

const testConnection = async () => {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'isotopos',
      authPlugins: {
        mysql_native_password: () => () => require('mysql2/lib/auth_plugins/mysql_native_password')
      },
      insecureAuth: true,  // Permitir autenticación antigua
      connectTimeout: 10000
    });
    
    console.log('✅ ¡CONEXIÓN EXITOSA!');
    
    const [rows] = await connection.query('SELECT VERSION() as version');
    console.log(`📊 MySQL Version: ${rows[0].version}\n`);
    
    await connection.end();
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('📝 Código:', error.code);
  }
};

testConnection();
