require("dotenv").config();
const bcrypt = require("bcrypt");
const pool = require("./pool");

const SALT_ROUNDS = 8;

const seed = async () => {
  try {
    console.log("Seeding database...");

    // =========================
    // 1. DROP TABLES (child → parent)
    // =========================
    await pool.query("DROP TABLE IF EXISTS rsvps");
    await pool.query("DROP TABLE IF EXISTS events");
    await pool.query("DROP TABLE IF EXISTS users");

    // =========================
    // 2. CREATE TABLES
    // =========================

    // USERS
    await pool.query(`
      CREATE TABLE users (
        user_id SERIAL PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL
      );
    `);

    // EVENTS
    await pool.query(`
      CREATE TABLE events (
        event_id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        date TEXT NOT NULL,
        location TEXT NOT NULL,
        event_type TEXT NOT NULL,
        max_capacity INTEGER NOT NULL,
        user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE
      );
    `);

    // RSVPS
    await pool.query(`
      CREATE TABLE rsvps (
        rsvp_id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
        event_id INTEGER REFERENCES events(event_id) ON DELETE CASCADE,
        UNIQUE (user_id, event_id)
      );
    `);

    console.log("Tables created!");

    // =========================
    // 3. SEED USERS
    // =========================

    const aliceHash = await bcrypt.hash("password123", SALT_ROUNDS);
    const bobHash = await bcrypt.hash("password123", SALT_ROUNDS);
    const carolHash = await bcrypt.hash("password123", SALT_ROUNDS);

    const userInsert = `
      INSERT INTO users (username, password_hash)
      VALUES ($1, $2)
      RETURNING user_id;
    `;

    const alice = await pool.query(userInsert, ["alice", aliceHash]);
    const bob = await pool.query(userInsert, ["bob", bobHash]);
    const carol = await pool.query(userInsert, ["carol", carolHash]);

    const aliceId = alice.rows[0].user_id;
    const bobId = bob.rows[0].user_id;
    const carolId = carol.rows[0].user_id;

    // =========================
    // 4. SEED EVENTS
    // =========================

    const eventInsert = `
      INSERT INTO events
      (title, description, date, location, event_type, max_capacity, user_id)
      VALUES
      ($1,$2,$3,$4,$5,$6,$7)
      RETURNING event_id;
    `;

    const e1 = await pool.query(eventInsert, [
      "React Workshop",
      "Learn React basics",
      "2025-06-01",
      "NYC",
      "workshop",
      30,
      aliceId
    ]);

    const e2 = await pool.query(eventInsert, [
      "Networking Night",
      "Meet developers",
      "2025-07-01",
      "Brooklyn",
      "networking",
      50,
      bobId
    ]);

    const e3 = await pool.query(eventInsert, [
      "Music Concert",
      "Live show",
      "2025-08-01",
      "Queens",
      "concert",
      100,
      carolId
    ]);

    // =========================
    // 5. SEED RSVPS
    // =========================

    await pool.query(
      `INSERT INTO rsvps (user_id, event_id) VALUES ($1, $2)`,
      [aliceId, e2.rows[0].event_id]
    );

    await pool.query(
      `INSERT INTO rsvps (user_id, event_id) VALUES ($1, $2)`,
      [bobId, e1.rows[0].event_id]
    );

    await pool.query(
      `INSERT INTO rsvps (user_id, event_id) VALUES ($1, $2)`,
      [carolId, e1.rows[0].event_id]
    );

    console.log("Database seeded successfully!");
  } catch (err) {
    console.error("Seed error:", err);
  } finally {
    pool.end();
  }
};

seed();