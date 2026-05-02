const bcrypt = require("bcrypt")
const userModel = require("../models/userModel")
const eventModel = require("../models/eventModel")
const rsvpModel = require("../models/rsvpModel")

const updatePassword = async (req, res, next) => {
  try {
    const userId = Number(req.params.user_id)
    const { password } = req.body
    if (!password) {
      return res.status(400).json({ error: "Password required." })
    }
    if (req.session.userId !== userId) {
      return res.status(403).json({ error: "Forbidden." })
    }
    const passwordHash = await bcrypt.hash(password, 10)
    const updatedUser = await userModel.updatePassword(userId, passwordHash)
    if (!updatedUser) {
      return res.status(404).json({ error: "User not found." })
    }
    res.status(200).json(updatedUser)
  } catch (error) {
    next(error)
  }
}

const remove = async (req, res, next) => {
  try {
    const userId = Number(req.params.user_id)
    if (req.session.userId !== userId) {
      return res.status(403).json({ error: "Forbidden." })
    }

    const deletedUser = await userModel.remove(userId)
    if (!deletedUser) {
      return res.status(404).json({ error: "User not found." })
    }

    req.session = null

    res.status(200).json(deletedUser)
  } catch (error) {
    next(error);
  }
}

const listEvents = async (req, res, next) => {
  try {
    const userId = Number(req.params.user_id)
    const events = await eventModel.listByUserId(userId)
    res.status(200).json(events);
  } catch (error) {
    next(error);
  }
}

const listRsvps = async (req, res, next) => {
  try {
    const userId = Number(req.params.user_id)
    const events = await rsvpModel.listEventsByUserId(userId)
    res.status(200).json(events)
  } catch (error) {
    next(error);
  }
}

module.exports = {
  updatePassword,
  remove,
  listEvents,
  listRsvps,
}