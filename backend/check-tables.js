// Script para verificar tablas en la base de datos
import mysql from 'mysql2/promise';

const checkTables = async () => {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      port: 3306,
      user: 'root',
      password: 'Root4321',
      database: 'isotopos'
    });

    console.log('📊 Tablas existentes en la base de datos:\n');
    
    const [tables] = await connection.query('SHOW TABLES');
    
    if (tables.length === 0) {
      console.log('   ⚠️  No hay tablas. Necesitas ejecutar el schema completo.\n');
    } else {
      tables.forEach((row, index) => {
        const tableName = Object.values(row)[0];
        console.log(`   ${index + 1}. ${tableName}`);
      });
      console.log(`\n   Total: ${tables.length} tablas\n`);
    }

    await connection.end();
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
};

checkTables();
