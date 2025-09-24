import { initializeDatabase, getConnection, closeConnection } from '../src/common/db/mysql-connection';

// Mock mysql2/promise
jest.mock('mysql2/promise', () => ({
  createPool: jest.fn(() => ({
    getConnection: jest.fn(),
    end: jest.fn()
  }))
}));

describe('MySQL Connection', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    // Reset modules to clear singleton state
    jest.resetModules();
  });

  describe('initializeDatabase', () => {
    it('should create pool with correct configuration', async () => {
      const { createPool } = require('mysql2/promise');
      const { initializeDatabase } = require('../src/common/db/mysql-connection');
      
      await initializeDatabase();

      expect(createPool).toHaveBeenCalledWith({
        host: process.env.MYSQL_HOST || 'localhost',
        user: process.env.MYSQL_USER || 'root',
        password: process.env.MYSQL_PASSWORD || '',
        database: process.env.MYSQL_DATABASE,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
      });
    });

    it('should not create multiple pools on consecutive calls', async () => {
      const { createPool } = require('mysql2/promise');
      const { initializeDatabase } = require('../src/common/db/mysql-connection');
      
      await initializeDatabase();
      await initializeDatabase();

      expect(createPool).toHaveBeenCalledTimes(1);
    });

    it('should use environment variables when available', async () => {
      const originalEnv = process.env;
      process.env = {
        ...originalEnv,
        MYSQL_HOST: 'test-host',
        MYSQL_USER: 'test-user',
        MYSQL_PASSWORD: 'test-password',
        MYSQL_DATABASE: 'test-database'
      };

      const { createPool } = require('mysql2/promise');
      const { initializeDatabase } = require('../src/common/db/mysql-connection');
      
      await initializeDatabase();

      expect(createPool).toHaveBeenCalledWith({
        host: 'test-host',
        user: 'test-user',
        password: 'test-password',
        database: 'test-database',
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
      });

      process.env = originalEnv;
    });
  });

  describe('getConnection', () => {
    it('should return connection from pool', async () => {
      const mockConnection = { query: jest.fn() };
      const mockPool = {
        getConnection: jest.fn().mockResolvedValue(mockConnection)
      };
      
      const { createPool } = require('mysql2/promise');
      createPool.mockReturnValue(mockPool);
      
      const { initializeDatabase, getConnection } = require('../src/common/db/mysql-connection');
      await initializeDatabase();
      const connection = await getConnection();

      expect(mockPool.getConnection).toHaveBeenCalled();
      expect(connection).toBe(mockConnection);
    });

    it('should throw error when pool is not initialized', async () => {
      const { getConnection } = require('../src/common/db/mysql-connection');
      
      await expect(getConnection()).rejects.toThrow(
        'Database connection pool has not been initialized. Call initializeDatabase first.'
      );
    });
  });

  describe('closeConnection', () => {
    it('should close pool when it exists', async () => {
      const mockPool = {
        end: jest.fn().mockResolvedValue(undefined)
      };
      
      const { createPool } = require('mysql2/promise');
      createPool.mockReturnValue(mockPool);
      
      const { initializeDatabase, closeConnection } = require('../src/common/db/mysql-connection');
      await initializeDatabase();
      await closeConnection();

      expect(mockPool.end).toHaveBeenCalled();
    });

    it('should not throw error when pool does not exist', async () => {
      const { closeConnection } = require('../src/common/db/mysql-connection');
      
      await expect(closeConnection()).resolves.toBeUndefined();
    });

    it('should log when pool is closed', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      const mockPool = {
        end: jest.fn().mockResolvedValue(undefined)
      };
      
      const { createPool } = require('mysql2/promise');
      createPool.mockReturnValue(mockPool);
      
      const { initializeDatabase, closeConnection } = require('../src/common/db/mysql-connection');
      await initializeDatabase();
      await closeConnection();

      expect(consoleSpy).toHaveBeenCalledWith('MySQL pool closed');
      
      consoleSpy.mockRestore();
    });
  });

  describe('Integration', () => {
    it('should work with full flow', async () => {
      const mockConnection = { query: jest.fn() };
      const mockPool = {
        getConnection: jest.fn().mockResolvedValue(mockConnection),
        end: jest.fn().mockResolvedValue(undefined)
      };
      
      const { createPool } = require('mysql2/promise');
      createPool.mockReturnValue(mockPool);
      
      const { initializeDatabase, getConnection, closeConnection } = require('../src/common/db/mysql-connection');
      
      // Initialize
      await initializeDatabase();
      
      // Get connection
      const connection = await getConnection();
      expect(connection).toBe(mockConnection);
      
      // Close
      await closeConnection();
      expect(mockPool.end).toHaveBeenCalled();
    });
  });
});
