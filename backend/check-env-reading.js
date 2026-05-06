// Verificar qué lee realmente el sistema desde el .env
import dotenv from 'dotenv';
import { readFileSync } from 'fs';

dotenv.config();

console.log('📄 Contenido raw del archivo .env:\n');
const envContent = readFileSync('.env', 'utf-8');
const dbLines = envContent.split('\n').filter(line => line.startsWith('DB_'));
dbLines.forEach(line => console.log(`   ${line}`));

console.log('\n📦 Variables que lee dotenv:\n');
console.log(`   DB_HOST: "${process.env.DB_HOST}"`);
console.log(`   DB_PORT: "${process.env.DB_PORT}"`);
console.log(`   DB_USER: "${process.env.DB_USER}"`);
console.log(`   DB_PASSWORD: "${process.env.DB_PASSWORD}"`);
console.log(`   DB_NAME: "${process.env.DB_NAME}"`);

console.log('\n🔍 Análisis de DB_PASSWORD:');
const password = process.env.DB_PASSWORD;
console.log(`   Longitud: ${password?.length || 0}`);
console.log(`   Primer carácter: "${password?.[0]}"`);
console.log(`   Último carácter: "${password?.[password.length-1]}"`);
console.log(`   Tiene espacios al inicio/final: ${password !== password?.trim()}`);
