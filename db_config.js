require('dotenv').config();
const mysql = require('mysql2/promise');

// Crear un pool de conexiones para manejar múltiples peticiones eficientemente
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

console.log('Pool de MySQL creado. Listo para conectar a RDS.');

module.exports = { pool };