const express = require("express")
const mongoose = require("mongoose")
const User = require("../models/User")

const router = express.Router()

router.get("/:id", async (req, res) => {
  try {
    const id = req.params.id
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid user id" })
    }

    const isOwner = req.user.id === id
    const isAdmin = req.user.role === "admin"

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Forbidden" })
    }

    const user = await User.findById(id).select("-passwordHash")
    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }

    return res.status(200).json(user)
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch user" })
  }
})

router.put("/:id", async (req, res) => {
  try {
    const id = req.params.id
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid user id" })
    }

    const isOwner = req.user.id === id
    const isAdmin = req.user.role === "admin"

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Forbidden" })
    }

    const updates = {}
    if (req.body.username !== undefined) {
      updates.username = req.body.username
    }
    if (req.body.email !== undefined) {
      updates.email = req.body.email
    }
    if (req.body.profileImage !== undefined) {
      updates.profileImage = req.body.profileImage
    }

    const updated = await User.findByIdAndUpdate(id, updates, { new: true }).select("-passwordHash")
    if (!updated) {
      return res.status(404).json({ message: "User not found" })
    }

    return res.status(200).json(updated)
  } catch (err) {
    return res.status(500).json({ message: "Failed to update user" })
  }
})

router.delete("/:id", async (req, res) => {
  try {
    const id = req.params.id
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid user id" })
    }

    const isOwner = req.user.id === id
    const isAdmin = req.user.role === "admin"

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Forbidden" })
    }

    const deleted = await User.findByIdAndDelete(id)
    if (!deleted) {
      return res.status(404).json({ message: "User not found" })
    }

    return res.status(200).json({ message: "User deleted" })
  } catch (err) {
    return res.status(500).json({ message: "Failed to delete user" })
  }
})

module.exports = router

