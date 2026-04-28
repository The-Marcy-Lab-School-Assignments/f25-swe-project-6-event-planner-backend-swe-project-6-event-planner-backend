require("dotenv").config();
const { Pool } = require("pg");

// Dev config (local postgres)
const devConfig = {
  host: process.env.PGHOST,
  port: process.env.PGPORT,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE,
};

const prodConfig = {
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
};

const pool = new Pool(
  process.env.DATABASE_URL ? prodConfig : devConfig
);

module.exports = pool;