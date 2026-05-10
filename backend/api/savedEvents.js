const express = require("express")
const mongoose = require("mongoose")
const SavedEvent = require("../models/SavedEvent")
const Event = require("../models/Event")

const router = express.Router()

router.get("/user/:userId", async (req, res) => {
  try {
    const userId = req.params.userId

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user id" })
    }

    const isOwner = req.user.id === userId
    const isAdmin = req.user.role === "admin"

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Forbidden" })
    }

    const rows = await SavedEvent.find({ userId: userId }).populate("eventId").sort({ createdAt: -1 })
    return res.status(200).json(rows)
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch saved events" })
  }
})

router.get("/recommendations/:userId", async (req, res) => {
  try {
    const userId = req.params.userId

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user id" })
    }

    const isOwner = req.user.id === userId
    const isAdmin = req.user.role === "admin"

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Forbidden" })
    }

    const saved = await SavedEvent.find({ userId: userId }).populate("eventId")

    const organizerSet = new Set()
    const campusSet = new Set()
    const savedEventIds = new Set()

    for (let i = 0; i < saved.length; i += 1) {
      const item = saved[i]
      if (item.eventId) {
        organizerSet.add(item.eventId.organizer)
        campusSet.add(item.eventId.campusSection)
        savedEventIds.add(String(item.eventId._id))
      }
    }

    const organizerArray = Array.from(organizerSet)
    const campusArray = Array.from(campusSet)

    let similarByHost = []
    if (organizerArray.length > 0) {
      const hostRows = await Event.find({ approved: true, organizer: { $in: organizerArray } }).sort({ createdAt: -1 })
      for (let i = 0; i < hostRows.length; i += 1) {
        const key = String(hostRows[i]._id)
        if (!savedEventIds.has(key)) {
          similarByHost.push(hostRows[i])
        }
      }
      similarByHost = similarByHost.slice(0, 12)
    }

    let nearbyByCampus = []
    if (campusArray.length > 0) {
      const campusRows = await Event.find({ approved: true, campusSection: { $in: campusArray } }).sort({ createdAt: -1 })
      for (let i = 0; i < campusRows.length; i += 1) {
        const key = String(campusRows[i]._id)
        if (!savedEventIds.has(key)) {
          nearbyByCampus.push(campusRows[i])
        }
      }
      nearbyByCampus = nearbyByCampus.slice(0, 12)
    }

    return res.status(200).json({
      similarByHost: similarByHost,
      nearbyByCampus: nearbyByCampus
    })
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch recommendations" })
  }
})

router.post("/", async (req, res) => {
  try {
    const eventId = req.body.eventId
    const note = req.body.note || ""
    const notify = Boolean(req.body.notify)

    const created = await SavedEvent.create({
      userId: req.user.id,
      eventId: eventId,
      note: note,
      notify: notify
    })

    return res.status(201).json(created)
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({ message: "Event already saved" })
    }
    return res.status(500).json({ message: "Failed to save event" })
  }
})

router.put("/:id", async (req, res) => {
  try {
    const id = req.params.id

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid saved event id" })
    }

    const row = await SavedEvent.findById(id)
    if (!row) {
      return res.status(404).json({ message: "Saved event not found" })
    }

    const isOwner = String(row.userId) === req.user.id
    const isAdmin = req.user.role === "admin"

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Forbidden" })
    }

    const updates = {}
    if (req.body.note !== undefined) {
      updates.note = req.body.note
    }
    if (req.body.notify !== undefined) {
      updates.notify = Boolean(req.body.notify)
    }

    const updated = await SavedEvent.findByIdAndUpdate(id, updates, { new: true }).populate("eventId")
    return res.status(200).json(updated)
  } catch (err) {
    return res.status(500).json({ message: "Failed to update saved event" })
  }
})

router.delete("/:id", async (req, res) => {
  try {
    const id = req.params.id

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid saved event id" })
    }

    const row = await SavedEvent.findById(id)
    if (!row) {
      return res.status(404).json({ message: "Saved event not found" })
    }

    const isOwner = String(row.userId) === req.user.id
    const isAdmin = req.user.role === "admin"

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Forbidden" })
    }

    await SavedEvent.findByIdAndDelete(id)
    return res.status(200).json({ message: "Saved event deleted" })
  } catch (err) {
    return res.status(500).json({ message: "Failed to delete saved event" })
  }
})

module.exports = router
