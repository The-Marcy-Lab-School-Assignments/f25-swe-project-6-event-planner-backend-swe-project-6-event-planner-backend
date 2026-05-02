const bcrypt = require("bcrypt");
const pool = require("./pool");

const seed = async () => {
    try{
        await pool.query(`DROP TABLE IF EXISTS rsvps;`)
        await pool.query(`DROP TABLE IF EXISTS events;`)
        await pool.query(`DROP TABLE IF EXISTS users;`)

        await pool.query(`
            CREATE TABLE users (
            user_id SERIAL PRIMARY KEY,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL
            )
        `)
        await pool.query(`
            CREATE TABLE events (
            event_id SERIAL PRIMARY KEY,
            title TEXT NOT NULL,
            description TEXT,
            date TEXT NOT NULL,
            location TEXT NOT NULL,
            event_type TEXT NOT NULL CHECK (
            event_type IN (
            'conference',
            'workshop',
            'social',
            'networking',
            'concert',
            'sports',
            'fundraiser',
            'other'
        )
    ),
            max_capacity INTEGER NOT NULL,
            user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE
    )
        `)
        await pool.query(`
            CREATE TABLE rsvps (
            rsvp_id SERIAL PRIMARY KEY,
            user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
            event_id INTEGER REFERENCES events(event_id) ON DELETE CASCADE,
            UNIQUE (user_id, event_id)
            )
        `)
        const alicePassword = await bcrypt.hash("password123", 10)
        const bobPassword = await bcrypt.hash("password123", 10)
        const charliePassword = await bcrypt.hash("password123", 10)
        const usersResult = await pool.query(`
            INSERT INTO users (username, password_hash)
            VALUES
            ($1, $2),
            ($3, $4),
            ($5, $6)
            RETURNING *;
            `,
            [
                "alice",
                alicePassword,
                "bob",
                bobPassword,
                "charlie",
                charliePassword,
            ]
        )
        const aliceId = usersResult.rows[0].user_id;
        const bobId = usersResult.rows[1].user_id;
        const charlieId = usersResult.rows[2].user_id;
        const eventsResult = await pool.query(`
            INSERT INTO events 
            (title, description, date, location, event_type, max_capacity, user_id)
            VALUES 
            ($1, $2, $3, $4, $5, $6, $7),
            ($8, $9, $10, $11, $12, $13, $14),
            ($15, $16, $17, $18, $19, $20, $21),
            ($22, $23, $24, $25, $26, $27, $28),
            ($29, $30, $31, $32, $33, $34, $35)
            RETURNING *;
            `,
            [
                "React & Node Workshop",
                "A hands-on workshop for building fullstack apps.",
                "2025-06-01",
                "New York, NY",
                "workshop",
                30,
                aliceId,

                "Tech Networking Night",
                "Meet other developers and tech professionals.",
                "2025-06-15",
                "Brooklyn, NY",
                "networking",
                100,
                bobId,

                "Summer Concert",
                "Outdoor concert with local artists.",
                "2025-07-01",
                "Queens, NY",
                "concert",
                200,
                charlieId,

                "Charity Basketball Game",
                "A fundraiser sports event for the community.",
                "2025-07-20",
                "Manhattan, NY",
                "sports",
                75,
                aliceId,

                "Community Fundraiser",
                "Raise money for local programs.",
                "2025-08-10",
                "Bronx, NY",
                "fundraiser",
                50,
                bobId,
            ]
        )
        const eventOneId = eventsResult.rows[0].event_id
        const eventTwoId = eventsResult.rows[1].event_id
        const eventThreeId = eventsResult.rows[2].event_id

        await pool.query(`
            INSERT INTO rsvps (user_id, event_id)
            VALUES
            ($1, $2),
            ($3, $4),
            ($5, $6),
            ($7, $8);

            `,
            [
                aliceId,
                eventTwoId,
                bobId,
                eventOneId,
                charlieId,
                eventOneId,
                aliceId,
                eventThreeId,
            ]
        )
        console.log("Database seeded successfully.")
    } catch (error){
        console.error("Error seeding database:", error)
    } finally {
        pool.end()
    }
}

seed()