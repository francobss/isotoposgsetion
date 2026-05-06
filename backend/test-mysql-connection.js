// Script para probar conexión a MySQL
import mysql from 'mysql2/promise';

const testConnection = async () => {
  console.log('🔍 Probando conexión a MySQL...\n');
  
  const passwords = ['', 'root', 'Root4321', 'root123', 'password', 'admin'];
  
  for (const password of passwords) {
    try {
      console.log(`   Probando con password: "${password || '(vacío)'}"`);
      
      const connection = await mysql.createConnection({
        host: 'localhost',
        port: 3306,
        user: 'root',
        password: password,
        connectTimeout: 5000
      });
      
      console.log(`   ✅ ¡CONEXIÓN EXITOSA!`);
      console.log(`\n📝 Actualiza tu archivo .env con:`);
      console.log(`   DB_PASSWORD=${password}\n`);
      
      await connection.end();
      return;
      
    } catch (error) {
      console.log(`   ❌ Falló: ${error.message}`);
    }
  }
  
  console.log('\n⚠️  No se encontró la contraseña correcta.');
  console.log('   Opciones:');
  console.log('   1. Resetea la contraseña de MySQL');
  console.log('   2. Usa otro usuario de MySQL');
  console.log('   3. Verifica que MySQL esté corriendo\n');
};

testConnection();
