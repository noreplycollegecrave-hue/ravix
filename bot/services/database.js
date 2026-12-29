// Re-exports centralized database connection manager for backward compatibility.
export {
  connectDatabase,
  getConnectionStatus,
  disconnectDatabase,
} from '../../database/connect.js';
