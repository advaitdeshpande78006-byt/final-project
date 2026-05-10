const express = require("express")
const mongoose = require("mongoose")
const RSVP = require("../models/RSVP")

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

    const rows = await RSVP.find({ userId: userId }).populate("eventId").sort({ createdAt: -1 })
    return res.status(200).json(rows)
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch user RSVPs" })
  }
})

router.get("/event/:eventId", async (req, res) => {
  try {
    const eventId = req.params.eventId

    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({ message: "Invalid event id" })
    }

    const rows = await RSVP.find({ eventId: eventId }).populate("userId", "username email")
    return res.status(200).json(rows)
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch event RSVPs" })
  }
})

router.post("/", async (req, res) => {
  try {
    const eventId = req.body.eventId
    const bringingFriends = req.body.bringingFriends
    const friendsCount = req.body.friendsCount

    const created = await RSVP.create({
      userId: req.user.id,
      eventId: eventId,
      bringingFriends: Boolean(bringingFriends),
      friendsCount: Number(friendsCount || 0)
    })

    return res.status(201).json(created)
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({ message: "Duplicate RSVP not allowed" })
    }
    return res.status(500).json({ message: "Failed to create RSVP" })
  }
})

router.put("/:id", async (req, res) => {
  try {
    const id = req.params.id

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid RSVP id" })
    }

    const row = await RSVP.findById(id)
    if (!row) {
      return res.status(404).json({ message: "RSVP not found" })
    }

    const isOwner = String(row.userId) === req.user.id
    const isAdmin = req.user.role === "admin"

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Forbidden" })
    }

    const updates = {}
    if (req.body.bringingFriends !== undefined) {
      updates.bringingFriends = Boolean(req.body.bringingFriends)
    }
    if (req.body.friendsCount !== undefined) {
      updates.friendsCount = Number(req.body.friendsCount)
    }

    const updated = await RSVP.findByIdAndUpdate(id, updates, { new: true })
    return res.status(200).json(updated)
  } catch (err) {
    return res.status(500).json({ message: "Failed to update RSVP" })
  }
})

router.delete("/:id", async (req, res) => {
  try {
    const id = req.params.id

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid RSVP id" })
    }

    const row = await RSVP.findById(id)
    if (!row) {
      return res.status(404).json({ message: "RSVP not found" })
    }

    const isOwner = String(row.userId) === req.user.id
    const isAdmin = req.user.role === "admin"

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Forbidden" })
    }

    await RSVP.findByIdAndDelete(id)
    return res.status(200).json({ message: "RSVP deleted" })
  } catch (err) {
    return res.status(500).json({ message: "Failed to delete RSVP" })
  }
})

module.exports = router
