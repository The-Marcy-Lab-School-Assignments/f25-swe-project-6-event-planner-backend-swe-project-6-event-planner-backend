require("dotenv").config()

const express = require("express")
const path = require("path");
const cookieSession = require("cookie-session")
const logRoutes = require("./middleware/logRoutes")
const checkAuthentication = require("./middleware/checkAuthentication")
const authControllers = require("./controllers/authControllers")
const userControllers = require("./controllers/userControllers")
const eventControllers = require("./controllers/eventControllers")
const rsvpControllers = require("./controllers/rsvpControllers")

const app = express()
const PORT = process.env.PORT || 8080
app.use(express.json())
app.use(express.static(path.join(__dirname, "../frontend")));



app.use(
  cookieSession({
    name: "session",
    keys: [process.env.SESSION_SECRET || "devSecret"],
    maxAge: 24 * 60 * 60 * 1000,
  })
)

app.use(logRoutes)
app.post("/api/auth/register", authControllers.register)
app.post("/api/auth/login", authControllers.login)
app.get("/api/auth/me", authControllers.me)
app.delete("/api/auth/logout", authControllers.logout)

app.patch(
  "/api/users/:user_id",
  checkAuthentication,
  userControllers.updatePassword
)

app.delete(
  "/api/users/:user_id",
  checkAuthentication,
  userControllers.remove
)

app.get("/api/users/:user_id/events", userControllers.listEvents)
app.get("/api/users/:user_id/rsvps", userControllers.listRsvps)
app.get("/api/events", eventControllers.list)
app.post("/api/events", checkAuthentication, eventControllers.create)

app.patch(
  "/api/events/:event_id",
  checkAuthentication,
  eventControllers.update
)

app.delete(
  "/api/events/:event_id",
  checkAuthentication,
  eventControllers.remove
)

app.post(
  "/api/events/:event_id/rsvps",
  checkAuthentication,
  rsvpControllers.create
)

app.delete(
  "/api/events/:event_id/rsvps",
  checkAuthentication,
  rsvpControllers.remove
)


app.use((req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"))
})

app.use((err, req, res, next) => {
  console.error(err)

  res.status(500).json({ error: "Internal server error." })
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})