const express = require("express")
const mongoose = require("mongoose")
const HostApplication = require("../models/HostApplication")
const User = require("../models/User")
const { requireRole } = require("../middleware/auth")

const router = express.Router()

router.get("/me", async (req, res) => {
  try {
    const rows = await HostApplication.find({ userId: req.user.id }).sort({ createdAt: -1 })
    return res.status(200).json(rows)
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch your host applications" })
  }
})

router.get("/", requireRole(["admin"]), async (req, res) => {
  try {
    const rows = await HostApplication.find({}).populate("userId", "username email role").sort({ createdAt: -1 })
    return res.status(200).json(rows)
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch host applications" })
  }
})

router.post("/", async (req, res) => {
  try {
    const fullName = req.body.fullName
    const email = req.body.email
    const reason = req.body.reason
    const experience = req.body.experience || ""

    if (!fullName || !email || !reason) {
      return res.status(400).json({ message: "fullName, email, reason required" })
    }

    const pending = await HostApplication.findOne({ userId: req.user.id, status: "pending" })
    if (pending) {
      return res.status(409).json({ message: "Pending application already exists" })
    }

    const created = await HostApplication.create({
      userId: req.user.id,
      fullName: fullName,
      email: email,
      reason: reason,
      experience: experience,
      status: "pending"
    })

    return res.status(201).json(created)
  } catch (err) {
    return res.status(500).json({ message: "Failed to create host application" })
  }
})

router.put("/:id", async (req, res) => {
  try {
    const id = req.params.id

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid application id" })
    }

    const row = await HostApplication.findById(id)
    if (!row) {
      return res.status(404).json({ message: "Host application not found" })
    }

    const isOwner = String(row.userId) === req.user.id
    const isAdmin = req.user.role === "admin"

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Forbidden" })
    }

    const updates = {}
    if (req.body.fullName !== undefined) {
      updates.fullName = req.body.fullName
    }
    if (req.body.email !== undefined) {
      updates.email = req.body.email
    }
    if (req.body.reason !== undefined) {
      updates.reason = req.body.reason
    }
    if (req.body.experience !== undefined) {
      updates.experience = req.body.experience
    }

    const updated = await HostApplication.findByIdAndUpdate(id, updates, { new: true })
    return res.status(200).json(updated)
  } catch (err) {
    return res.status(500).json({ message: "Failed to update host application" })
  }
})

router.put("/:id/status", requireRole(["admin"]), async (req, res) => {
  try {
    const id = req.params.id
    const status = req.body.status

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid application id" })
    }

    if (!["pending", "approved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" })
    }

    const updated = await HostApplication.findByIdAndUpdate(id, { status: status }, { new: true })
    if (!updated) {
      return res.status(404).json({ message: "Host application not found" })
    }

    if (status === "approved") {
      await User.findByIdAndUpdate(updated.userId, { role: "host" })
    }

    return res.status(200).json(updated)
  } catch (err) {
    return res.status(500).json({ message: "Failed to update host status" })
  }
})

router.delete("/:id", async (req, res) => {
  try {
    const id = req.params.id

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid application id" })
    }

    const row = await HostApplication.findById(id)
    if (!row) {
      return res.status(404).json({ message: "Host application not found" })
    }

    const isOwner = String(row.userId) === req.user.id
    const isAdmin = req.user.role === "admin"

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Forbidden" })
    }

    await HostApplication.findByIdAndDelete(id)
    return res.status(200).json({ message: "Host application deleted" })
  } catch (err) {
    return res.status(500).json({ message: "Failed to delete host application" })
  }
})

module.exports = router

