const rsvpModel = require("../models/rsvpModel");


const create = async (req, res, next) => {
  try {
    const eventId = Number(req.params.event_id)
    const userId = req.session.userId
    const rsvp = await rsvpModel.create(userId, eventId)
    res.status(201).json(rsvp);
  } catch (error) {

    next(error);
  }
}

const remove = async (req, res, next) => {
  try {
    const eventId = Number(req.params.event_id)
    const userId = req.session.userId
    const rsvp = await rsvpModel.remove(userId, eventId)
    res.status(200).json(rsvp)
  } catch (error) {
    next(error);
  }
}

module.exports = {
  create,
  remove,
}