// Script para ver la estructura de event_attendees
import mysql from 'mysql2/promise';

const checkStructure = async () => {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      port: 3306,
      user: 'root',
      password: 'root123',
      database: 'isotopos'
    });

    console.log('📋 Estructura de la tabla event_attendees:\n');
    
    const [columns] = await connection.query('DESCRIBE event_attendees');
    
    console.log('Columnas:');
    columns.forEach(col => {
      console.log(`  - ${col.Field} (${col.Type}) ${col.Null === 'NO' ? 'NOT NULL' : 'NULL'} ${col.Default !== null ? `DEFAULT ${col.Default}` : ''}`);
    });
    
    console.log('\n📊 Datos de ejemplo:');
    const [rows] = await connection.query('SELECT * FROM event_attendees LIMIT 5');
    console.log(rows);

    await connection.end();
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
};

checkStructure();
