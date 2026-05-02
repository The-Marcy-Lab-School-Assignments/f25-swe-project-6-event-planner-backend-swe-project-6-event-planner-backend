
const eventModel = require("../models/eventModel");


const list = async (req, res, next) => {
  try {
    const events = await eventModel.list()
    res.status(200).json(events);
  } catch (error) {
    next(error);
  }
}

const create = async (req, res, next) => {
  try {
    const {
      title,
      description,
      date,
      location,
      event_type,
      max_capacity,
    } = req.body;
    if (!title || !date || !location || !event_type || !max_capacity) {
      return res.status(400).json({ error: "Missing required fields." });
    }
    if (!eventModel.validEventTypes.includes(event_type)) {
      return res.status(400).json({ error: "Invalid event_type." });
    }
    const eventData = {
      title,
      description,
      date,
      location,
      event_type,
      max_capacity,
    }
    const event = await eventModel.create(eventData, req.session.userId)
    res.status(201).json(event)
  } catch (error) {
    next(error)
  }
}

const update = async (req, res, next) => {
  try {
    const eventId = Number(req.params.event_id)
    const existingEvent = await eventModel.findById(eventId)
    if (!existingEvent) {
      return res.status(404).json({ error: "Event not found." })
    }
    if (existingEvent.user_id !== req.session.userId) {
      return res.status(403).json({ error: "Forbidden." })
    }
    if (
      req.body.event_type &&
      !eventModel.validEventTypes.includes(req.body.event_type)
    ) {
      return res.status(400).json({ error: "Invalid event_type." })
    }
    const updatedEvent = await eventModel.update(eventId, req.body)
    res.status(200).json(updatedEvent)
  } catch (error) {
    next(error);
  }
}

const remove = async (req, res, next) => {
  try {
    const eventId = Number(req.params.event_id)
    const existingEvent = await eventModel.findById(eventId)
    if (!existingEvent) {
      return res.status(404).json({ error: "Event not found." })
    }
    if (existingEvent.user_id !== req.session.userId) {
      return res.status(403).json({ error: "Forbidden." })
    }
    const deletedEvent = await eventModel.remove(eventId)
    res.status(200).json(deletedEvent)
  } catch (error) {
    next(error);
  }
}

module.exports = {
  list,
  create,
  update,
  remove,
}