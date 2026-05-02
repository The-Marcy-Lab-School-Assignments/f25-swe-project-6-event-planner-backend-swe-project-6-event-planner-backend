const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool ({
    connectionString: process.env.PG_CONNECTION_STRING || undefined
})

module.exports = pool 