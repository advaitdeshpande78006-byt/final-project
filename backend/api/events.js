const express = require("express")
const mongoose = require("mongoose")
const Event = require("../models/Event")
const RSVP = require("../models/RSVP")
const { auth, optionalAuth, requireRole } = require("../middleware/auth")

const router = express.Router()

router.get("/trending", async (req, res) => {
  try {
    const eventIds = await RSVP.aggregate([
      { $group: { _id: "$eventId", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ])

    const ids = eventIds.map((x) => x._id)
    const events = await Event.find({ _id: { $in: ids }, approved: true })
    const countMap = {}

    for (let i = 0; i < eventIds.length; i += 1) {
      countMap[String(eventIds[i]._id)] = eventIds[i].count
    }

    const merged = []
    for (let i = 0; i < events.length; i += 1) {
      const e = events[i].toObject()
      const key = String(e._id)
      e.rsvpCount = countMap[key] || 0
      merged.push(e)
    }

    merged.sort((a, b) => {
      if (a.rsvpCount > b.rsvpCount) {
        return -1
      }
      if (a.rsvpCount < b.rsvpCount) {
        return 1
      }
      return 0
    })

    return res.status(200).json(merged)
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch trending events" })
  }
})

router.get("/campus/:section", async (req, res) => {
  try {
    const section = req.params.section
    const rows = await Event.find({ approved: true, campusSection: section }).sort({ createdAt: -1 })
    return res.status(200).json(rows)
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch campus events" })
  }
})

router.get("/", optionalAuth, async (req, res) => {
  try {
    if (req.user && req.user.role === "admin") {
      const all = await Event.find({}).sort({ createdAt: -1 })
      return res.status(200).json(all)
    }

    if (req.user && req.query.mine === "true") {
      const mine = await Event.find({ createdBy: req.user.id }).sort({ createdAt: -1 })
      return res.status(200).json(mine)
    }

    const approved = await Event.find({ approved: true }).sort({ createdAt: -1 })
    return res.status(200).json(approved)
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch events" })
  }
})

router.get("/:id", auth, async (req, res) => {
  try {
    const id = req.params.id
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid event id" })
    }

    const event = await Event.findById(id)
    if (!event) {
      return res.status(404).json({ message: "Event not found" })
    }

    if (event.approved) {
      return res.status(200).json(event)
    }

    const isOwner = String(event.createdBy) === req.user.id
    const isAdmin = req.user.role === "admin"

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Forbidden" })
    }

    return res.status(200).json(event)
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch event" })
  }
})

router.post("/", auth, requireRole(["host", "admin"]), async (req, res) => {
  try {
    const created = await Event.create({
      title: req.body.title,
      date: req.body.date,
      time: req.body.time,
      organizer: req.body.organizer,
      campusSection: req.body.campusSection,
      approved: false,
      createdBy: req.user.id
    })

    return res.status(201).json(created)
  } catch (err) {
    return res.status(500).json({ message: "Failed to create event" })
  }
})

router.put("/:id", auth, requireRole(["host", "admin"]), async (req, res) => {
  try {
    const id = req.params.id
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid event id" })
    }

    const event = await Event.findById(id)
    if (!event) {
      return res.status(404).json({ message: "Event not found" })
    }

    const isOwner = String(event.createdBy) === req.user.id
    const isAdmin = req.user.role === "admin"

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Forbidden" })
    }

    const updates = {}
    if (req.body.title !== undefined) {
      updates.title = req.body.title
    }
    if (req.body.date !== undefined) {
      updates.date = req.body.date
    }
    if (req.body.time !== undefined) {
      updates.time = req.body.time
    }
    if (req.body.organizer !== undefined) {
      updates.organizer = req.body.organizer
    }
    if (req.body.campusSection !== undefined) {
      updates.campusSection = req.body.campusSection
    }

    const updated = await Event.findByIdAndUpdate(id, updates, { new: true })
    return res.status(200).json(updated)
  } catch (err) {
    return res.status(500).json({ message: "Failed to update event" })
  }
})

router.delete("/:id", auth, requireRole(["host", "admin"]), async (req, res) => {
  try {
    const id = req.params.id
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid event id" })
    }

    const event = await Event.findById(id)
    if (!event) {
      return res.status(404).json({ message: "Event not found" })
    }

    const isOwner = String(event.createdBy) === req.user.id
    const isAdmin = req.user.role === "admin"

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Forbidden" })
    }

    await Event.findByIdAndDelete(id)
    return res.status(200).json({ message: "Event deleted" })
  } catch (err) {
    return res.status(500).json({ message: "Failed to delete event" })
  }
})

router.put("/:id/approval", auth, requireRole(["admin"]), async (req, res) => {
  try {
    const id = req.params.id
    const approved = req.body.approved

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid event id" })
    }

    if (typeof approved !== "boolean") {
      return res.status(400).json({ message: "approved must be boolean" })
    }

    const updated = await Event.findByIdAndUpdate(id, { approved: approved }, { new: true })
    if (!updated) {
      return res.status(404).json({ message: "Event not found" })
    }

    return res.status(200).json(updated)
  } catch (err) {
    return res.status(500).json({ message: "Failed to update approval" })
  }
})

module.exports = router

