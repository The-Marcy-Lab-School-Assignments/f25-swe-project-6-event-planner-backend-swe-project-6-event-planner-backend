const pool = require("../db/pool");

const create = async (userId, eventId) => {
  const result = await pool.query(
    `
    INSERT INTO rsvps (user_id, event_id)
    VALUES ($1, $2)
    ON CONFLICT (user_id, event_id) DO NOTHING
    RETURNING *;
    `,
    [userId, eventId]
  );

  return result.rows[0] || null
}

const remove = async (userId, eventId) => {
  const result = await pool.query(
    `
    DELETE FROM rsvps
    WHERE user_id = $1
      AND event_id = $2
    RETURNING *;
    `,
    [userId, eventId]
  );

  return result.rows[0] || null;
}

const listEventsByUserId = async (userId) => {
  const result = await pool.query(
    `
    SELECT 
      events.event_id,
      events.title,
      events.description,
      events.date,
      events.location,
      events.event_type,
      events.max_capacity,
      events.user_id,
      users.username,
      COUNT(all_rsvps.rsvp_id) AS rsvp_count
    FROM rsvps user_rsvps
    JOIN events
      ON user_rsvps.event_id = events.event_id
    JOIN users
      ON events.user_id = users.user_id
    LEFT JOIN rsvps all_rsvps
      ON events.event_id = all_rsvps.event_id
    WHERE user_rsvps.user_id = $1
    GROUP BY events.event_id, users.username
    ORDER BY events.date ASC;
    `,
    [userId]
  );

  return result.rows;
}

module.exports = {
  create,
  remove,
  listEventsByUserId,
}