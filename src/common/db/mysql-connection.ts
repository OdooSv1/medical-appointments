import { createPool, Pool } from 'mysql2/promise';

let pool: Pool;

export const initializeDatabase = async (): Promise<void> => {
  if (!pool) {
    pool = createPool({
      host: process.env.MYSQL_HOST || 'localhost',
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD || '',
      database: process.env.MYSQL_DATABASE,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });
    console.log('MySQL pool initialized');
  }
};

export const getConnection = async () => {
  if (!pool) {
    throw new Error('Database connection pool has not been initialized. Call initializeDatabase first.');
  }
  return pool.getConnection();
};

export const closeConnection = async (): Promise<void> => {
  if (pool) {
    await pool.end();
    console.log('MySQL pool closed');
  }
};