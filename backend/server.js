require("dotenv").config()
const express = require("express")
const cors = require("cors")
const connectDB = require("./config/db")
const { auth } = require("./middleware/auth")

const authRoutes = require("./api/auth")
const usersRoutes = require("./api/users")
const eventsRoutes = require("./api/events")
const eventDetailsRoutes = require("./api/eventDetails")
const rsvpsRoutes = require("./api/rsvps")
const savedEventsRoutes = require("./api/savedEvents")
const preferencesRoutes = require("./api/preferences")
const hostApplicationsRoutes = require("./api/hostApplications")

const app = express()

connectDB()

app.use(cors())
app.use(express.json())

app.get("/health", async (req, res) => {
  return res.status(200).json({ ok: true })
})

app.use("/api/auth", authRoutes)
app.use("/api/users", auth, usersRoutes)
app.use("/api/events", eventsRoutes)
app.use("/api/event-details", eventDetailsRoutes)
app.use("/api/rsvps", auth, rsvpsRoutes)
app.use("/api/saved-events", auth, savedEventsRoutes)
app.use("/api/preferences", auth, preferencesRoutes)
app.use("/api/host-applications", auth, hostApplicationsRoutes)

app.use(async (req, res) => {
  return res.status(404).json({ message: "Route not found" })
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log("Backend running on port " + PORT)
})
