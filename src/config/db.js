import "dotenv/config";
import pg from "pg";

const { Pool } = pg;

// Check if a hosted database connection string is provided
const databaseConfig = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
    }
  : {
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    };

// Create database connection pool
export const pool = new Pool({
  ...databaseConfig,
  max: 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 15000,
});

// Handle unexpected database connection errors
pool.on("error", (err) => {
  console.error("Unexpected database connection error:", err);
});

// Display the database environment being used
console.log(
  `Database environment: ${
    process.env.DATABASE_URL ? "Hosted PostgreSQL" : "Local PostgreSQL"
  }`
);
