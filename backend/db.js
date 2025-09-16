// Load environment variables before creating the pool
import dotenv from 'dotenv';
// load environment variables from .env
dotenv.config();

// Create and export a reusable Postgres pool. No Express code here.
import { Pool } from 'pg';

const haveDiscreteVars =
  process.env.PGUSER || process.env.PGHOST || process.env.PGDATABASE || process.env.PGPASSWORD;

const pool = haveDiscreteVars
  ? new Pool({
      user: process.env.PGUSER || process.env.DB_USER || 'postgres',
      host: process.env.PGHOST || process.env.DB_HOST || 'localhost',
      database: process.env.PGDATABASE || process.env.DB_NAME || 'postgres',
      password: String(
        process.env.PGPASSWORD ?? process.env.DB_PASSWORD ?? ''
      ),
      port: Number(process.env.PGPORT || process.env.DB_PORT || 5432),
      ssl:
        process.env.NODE_ENV === 'production'
          ? { rejectUnauthorized: false }
          : false,
    })
  : new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl:
        process.env.NODE_ENV === 'production'
          ? { rejectUnauthorized: false }
          : false,
    });

export default pool;
