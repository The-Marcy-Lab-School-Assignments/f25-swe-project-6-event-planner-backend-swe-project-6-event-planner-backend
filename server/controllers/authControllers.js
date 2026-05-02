const bcrypt = require("bcrypt")


const userModel = require("../models/userModel")

const register = async (req, res, next) => {
  try {
    const { username, password } = req.body
    if (!username || !password) {
      return res.status(400).json({ error: "Username and password required." })
    }
    const existingUser = await userModel.findByUsername(username)
    if (existingUser) {
      return res.status(409).json({ error: "Username already taken." })
    }
    const passwordHash = await bcrypt.hash(password, 10)
    const user = await userModel.create(username, passwordHash)
    req.session.userId = user.user_id
    res.status(201).json(user)
  } catch (error) {
    next(error);
  }
}

const login = async (req, res, next) => {
  try {
    const { username, password } = req.body
    const user = await userModel.findByUsername(username)
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials." })
    }
    const passwordsMatch = await bcrypt.compare(password, user.password_hash)
    if (!passwordsMatch) {
      return res.status(401).json({ error: "Invalid credentials." })
    }

    req.session.userId = user.user_id

    res.status(200).json({
      user_id: user.user_id,
      username: user.username,
    })
  } catch (error) {
    next(error)
  }
}

const me = async (req, res, next) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json(null);
    }

const user = await userModel.findById(req.session.userId)

    if (!user) {
      req.session = null
      return res.status(401).json(null);
    }
    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
}

const logout = async (req, res, next) => {
  try {
    req.session = null
    res.status(200).json({ message: "Logged out." })
  } catch (error) {
    next(error)
  }
}

module.exports = {
  register,
  login,
  me,
  logout,
}