const pool = require('../db/pool');


module.exports.list = async () => {
  const query = `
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
    JOIN users ON events.user_id = users.user_id
    LEFT JOIN rsvps ON events.event_id = rsvps.event_id
    GROUP BY events.event_id, users.username
    ORDER BY events.date ASC;
  `;

  const { rows } = await pool.query(query);
  return rows;
};

//
// GET EVENTS BY USER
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
      events.user_id,
      COUNT(rsvps.rsvp_id) AS rsvp_count
    FROM events
    LEFT JOIN rsvps ON events.event_id = rsvps.event_id
    WHERE events.user_id = $1
    GROUP BY events.event_id
    ORDER BY events.date ASC;
  `;

  const { rows } = await pool.query(query, [user_id]);
  return rows;
};

//
// FIND SINGLE EVENT (used for update/delete checks)
//
module.exports.find = async (event_id) => {
  const query = `
    SELECT 
      event_id,
      title,
      description,
      date,
      location,
      event_type,
      max_capacity,
      user_id
    FROM events
    WHERE event_id = $1;
  `;

  const { rows } = await pool.query(query, [event_id]);
  return rows[0] || null;
};

//
// CREATE EVENT
//
module.exports.create = async (data, user_id) => {
  const { title, description, date, location, event_type, max_capacity } = data;

  const query = `
    INSERT INTO events
      (title, description, date, location, event_type, max_capacity, user_id)
    VALUES
      ($1,$2,$3,$4,$5,$6,$7)
    RETURNING *;
  `;

  const values = [
    title,
    description,
    date,
    location,
    event_type,
    max_capacity,
    user_id
  ];

  const { rows } = await pool.query(query, values);
  return rows[0];
};

//
// UPDATE EVENT 
//
module.exports.update = async (event_id, data) => {
  const { title, description, date, location, event_type, max_capacity } = data;

  const query = `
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
  `;

  const values = [
    title,
    description,
    date,
    location,
    event_type,
    max_capacity,
    event_id
  ];

  const { rows } = await pool.query(query, values);
  return rows[0] || null;
};

//
// DELETE EVENT 
//
module.exports.destroy = async (event_id) => {
  const query = `
    DELETE FROM events
    WHERE event_id = $1
    RETURNING *;
  `;

  const { rows } = await pool.query(query, [event_id]);
  return rows[0] || null;
};