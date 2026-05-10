const express = require("express")
const mongoose = require("mongoose")
const EventDetail = require("../models/EventDetail")
const Event = require("../models/Event")
const { auth, requireRole } = require("../middleware/auth")

const router = express.Router()

router.get("/:eventId", auth, async (req, res) => {
  try {
    const eventId = req.params.eventId

    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({ message: "Invalid event id" })
    }

    const event = await Event.findById(eventId)
    if (!event) {
      return res.status(404).json({ message: "Event not found" })
    }

    if (!event.approved) {
      const isOwner = String(event.createdBy) === req.user.id
      const isAdmin = req.user.role === "admin"
      if (!isOwner && !isAdmin) {
        return res.status(403).json({ message: "Forbidden" })
      }
    }

    const detail = await EventDetail.findOne({ eventId: eventId })
    if (!detail) {
      return res.status(200).json({ eventId: eventId, description: "", imageUrl: "" })
    }

    return res.status(200).json(detail)
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch event detail" })
  }
})

router.post("/", auth, requireRole(["host", "admin"]), async (req, res) => {
  try {
    const eventId = req.body.eventId
    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({ message: "Invalid event id" })
    }

    const event = await Event.findById(eventId)
    if (!event) {
      return res.status(404).json({ message: "Event not found" })
    }

    const isOwner = String(event.createdBy) === req.user.id
    const isAdmin = req.user.role === "admin"
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Forbidden" })
    }

    const existing = await EventDetail.findOne({ eventId: eventId })
    if (existing) {
      return res.status(409).json({ message: "Detail already exists for this event" })
    }

    const created = await EventDetail.create({
      eventId: eventId,
      description: req.body.description || "",
      imageUrl: req.body.imageUrl || ""
    })

    return res.status(201).json(created)
  } catch (err) {
    return res.status(500).json({ message: "Failed to create event detail" })
  }
})

router.put("/:id", auth, requireRole(["host", "admin"]), async (req, res) => {
  try {
    const id = req.params.id
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid detail id" })
    }

    const detail = await EventDetail.findById(id)
    if (!detail) {
      return res.status(404).json({ message: "Event detail not found" })
    }

    const event = await Event.findById(detail.eventId)
    if (!event) {
      return res.status(404).json({ message: "Event not found" })
    }

    const isOwner = String(event.createdBy) === req.user.id
    const isAdmin = req.user.role === "admin"
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Forbidden" })
    }

    const updates = {}
    if (req.body.description !== undefined) {
      updates.description = req.body.description
    }
    if (req.body.imageUrl !== undefined) {
      updates.imageUrl = req.body.imageUrl
    }

    const updated = await EventDetail.findByIdAndUpdate(id, updates, { new: true })
    return res.status(200).json(updated)
  } catch (err) {
    return res.status(500).json({ message: "Failed to update event detail" })
  }
})

router.delete("/:id", auth, requireRole(["host", "admin"]), async (req, res) => {
  try {
    const id = req.params.id
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid detail id" })
    }

    const detail = await EventDetail.findById(id)
    if (!detail) {
      return res.status(404).json({ message: "Event detail not found" })
    }

    const event = await Event.findById(detail.eventId)
    if (!event) {
      return res.status(404).json({ message: "Event not found" })
    }

    const isOwner = String(event.createdBy) === req.user.id
    const isAdmin = req.user.role === "admin"
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Forbidden" })
    }

    await EventDetail.findByIdAndDelete(id)
    return res.status(200).json({ message: "Event detail deleted" })
  } catch (err) {
    return res.status(500).json({ message: "Failed to delete event detail" })
  }
})

module.exports = router
