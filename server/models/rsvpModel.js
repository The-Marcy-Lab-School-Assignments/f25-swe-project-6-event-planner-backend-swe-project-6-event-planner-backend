const pool = require('../db/pool');

//
// RSVP a user to an event
// (LIKE "like a bookmark" in the reference project)
//
module.exports.create = async (user_id, event_id) => {
  const query = `
    INSERT INTO rsvps (user_id, event_id)
    VALUES ($1, $2)
    ON CONFLICT (user_id, event_id) DO NOTHING
    RETURNING *;
  `;

  const { rows } = await pool.query(query, [user_id, event_id]);
  return rows[0] || null;
};

//
// Remove RSVP (un-RSVP)
//
module.exports.destroy = async (user_id, event_id) => {
  const query = `
    DELETE FROM rsvps
    WHERE user_id = $1 AND event_id = $2
    RETURNING *;
  `;

  const { rows } = await pool.query(query, [user_id, event_id]);
  return rows[0] || null;
};

//
// Get all events a user has RSVPed to
// (IMPORTANT: returns FULL event objects, not just RSVP rows)
//
module.exports.listByUser = async (user_id) => {
  const query = `
    SELECT 
      events.event_id,
      events.title,
      events.description,
      events.date,
      events.location,
      events.event_type,
      events.max_capacity,
      events.user_id
    FROM events
    JOIN rsvps ON events.event_id = rsvps.event_id
    WHERE rsvps.user_id = $1
    ORDER BY events.date ASC;
  `;

  const { rows } = await pool.query(query, [user_id]);
  return rows;
};