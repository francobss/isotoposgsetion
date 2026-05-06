// Verificar conexión con la contraseña del .env
import mysql from 'mysql2/promise';

const testEnvPassword = async () => {
  const password = 'Root4321'; // Del .env
  
  console.log(`🔍 Probando conexión con password del .env: "${password}"\n`);
  
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      port: 3306,
      user: 'root',
      password: password,
      database: 'isotopos'
    });
    
    console.log('✅ ¡CONEXIÓN EXITOSA con Root4321!\n');
    
    const [tables] = await connection.query('SHOW TABLES');
    console.log(`📊 Base de datos "isotopos" tiene ${tables.length} tablas\n`);
    
    await connection.end();
    
  } catch (error) {
    console.log(`❌ FALLÓ con Root4321: ${error.message}\n`);
    console.log('⚠️  La contraseña en el .env NO es correcta para tu MySQL');
    console.log('   Verifica cuál es la contraseña correcta de MySQL\n');
  }
};

testEnvPassword();
