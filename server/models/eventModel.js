const pool = require("../db/pool");

const validEventTypes = [
  "conference",
  "workshop",
  "social",
  "networking",
  "concert",
  "sports",
  "fundraiser",
  "other",
];

const list = async () => {
  const result = await pool.query(`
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
      COUNT(rsvps.rsvp_id) AS rsvp_count
    FROM events
    JOIN users
      ON events.user_id = users.user_id
    LEFT JOIN rsvps
      ON events.event_id = rsvps.event_id
    GROUP BY events.event_id, users.username
    ORDER BY events.date ASC;
  `);

  return result.rows
}

const findById = async (eventId) => {
  const result = await pool.query(
    `
    SELECT *
    FROM events
    WHERE event_id = $1;
    `,
    [eventId]
  );
  return result.rows[0]
}


const create = async (eventData, userId) => {
  const result = await pool.query(
    `
    INSERT INTO events
      (title, description, date, location, event_type, max_capacity, user_id)
    VALUES
      ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *;
    `,
    [
      eventData.title,
      eventData.description,
      eventData.date,
      eventData.location,
      eventData.event_type,
      eventData.max_capacity,
      userId,
    ]
  );

  return result.rows[0];
}

const update = async (eventId, eventData) => {
  const result = await pool.query(
    `
    UPDATE events
    SET
      title = COALESCE($1, title),
      description = COALESCE($2, description),
      date = COALESCE($3, date),
      location = COALESCE($4, location),
      event_type = COALESCE($5, event_type),
      max_capacity = COALESCE($6, max_capacity)
    WHERE event_id = $7
    RETURNING *;
    `,
    [
      eventData.title,
      eventData.description,
      eventData.date,
      eventData.location,
      eventData.event_type,
      eventData.max_capacity,
      eventId,
    ]
  );

  return result.rows[0];
}

const remove = async (eventId) => {
  const result = await pool.query(
    `
    DELETE FROM events
    WHERE event_id = $1
    RETURNING *;
    `,
    [eventId]
  );

  return result.rows[0]
}

const listByUserId = async (userId) => {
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
      COUNT(rsvps.rsvp_id) AS rsvp_count
    FROM events
    LEFT JOIN rsvps
      ON events.event_id = rsvps.event_id
    WHERE events.user_id = $1
    GROUP BY events.event_id
    ORDER BY events.date ASC;
    `,
    [userId]
  );

  return result.rows
}

module.exports = {
  validEventTypes,
  list,
  findById,
  create,
  update,
  remove,
  listByUserId,
}