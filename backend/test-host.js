// Probar con 127.0.0.1 en lugar de localhost (MySQL 5.5)
import mysql from 'mysql2/promise';

const testHosts = async () => {
  const hosts = ['localhost', '127.0.0.1'];
  
  console.log('🔍 Probando diferentes hosts para MySQL 5.5.28...\n');
  
  for (const host of hosts) {
    try {
      console.log(`Probando: ${host}...`);
      const connection = await mysql.createConnection({
        host: host,
        port: 3306,
        user: 'root',
        password: 'Root4321',
        database: 'isotopos',
        connectTimeout: 5000
      });
      
      console.log(`✅ ¡CONEXIÓN EXITOSA con ${host}!\n`);
      
      const [rows] = await connection.query('SELECT VERSION() as v, DATABASE() as db');
      console.log(`MySQL Version: ${rows[0].v}`);
      console.log(`Database: ${rows[0].db}\n`);
      
      await connection.end();
      
      console.log(`📝 Usa en tu .env:`);
      console.log(`DB_HOST=${host}\n`);
      return;
      
    } catch (error) {
      console.log(`❌ ${host}: ${error.message}\n`);
    }
  }
};

testHosts();
