// Probar variantes de la contraseña Root4321 para MySQL 5.5
import mysql from 'mysql2/promise';

const passwords = [
  'Root4321',
  'root4321', 
  'ROOT4321',
  'Root@4321',
  'root@4321',
  'Root_4321',
  'root_4321',
  'Root 4321',
  'root 4321',
  '',
  'root'
];

const testPasswords = async () => {
  console.log('🔍 Probando variantes de contraseña para MySQL 5.5.28...\n');
  
  for (const pwd of passwords) {
    try {
      const connection = await mysql.createConnection({
        host: 'localhost',
        port: 3306,
        user: 'root',
        password: pwd,
        database: 'isotopos',
        connectTimeout: 3000
      });
      
      console.log(`✅ ¡ÉXITO! Contraseña correcta: "${pwd}"`);
      console.log(`\n📝 Actualiza tu .env con:`);
      console.log(`DB_PASSWORD=${pwd}\n`);
      
      const [rows] = await connection.query('SELECT VERSION() as v');
      console.log(`MySQL Version: ${rows[0].v}`);
      
      await connection.end();
      return;
      
    } catch (error) {
      console.log(`❌ "${pwd}" - ${error.code === 'ER_ACCESS_DENIED_ERROR' ? 'acceso denegado' : error.code}`);
    }
  }
  
  console.log('\n⚠️  Ninguna variante funcionó.');
  console.log('   La contraseña debe ser diferente de Root4321\n');
};

testPasswords();
