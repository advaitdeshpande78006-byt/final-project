const express = require("express")
const mongoose = require("mongoose")
const UserPreference = require("../models/UserPreference")

const router = express.Router()

router.get("/:userId", async (req, res) => {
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

    const row = await UserPreference.findOne({ userId: userId })
    if (!row) {
      return res.status(200).json({ userId: userId, categories: [] })
    }

    return res.status(200).json(row)
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch preferences" })
  }
})

router.post("/", async (req, res) => {
  try {
    const categories = req.body.categories

    if (!Array.isArray(categories)) {
      return res.status(400).json({ message: "categories must be array" })
    }

    const existing = await UserPreference.findOne({ userId: req.user.id })
    if (existing) {
      return res.status(409).json({ message: "Preferences already exist" })
    }

    const created = await UserPreference.create({
      userId: req.user.id,
      categories: categories
    })

    return res.status(201).json(created)
  } catch (err) {
    return res.status(500).json({ message: "Failed to create preferences" })
  }
})

router.put("/:id", async (req, res) => {
  try {
    const id = req.params.id

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid preference id" })
    }

    const row = await UserPreference.findById(id)
    if (!row) {
      return res.status(404).json({ message: "Preference record not found" })
    }

    const isOwner = String(row.userId) === req.user.id
    const isAdmin = req.user.role === "admin"

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Forbidden" })
    }

    const categories = req.body.categories
    if (!Array.isArray(categories)) {
      return res.status(400).json({ message: "categories must be array" })
    }

    const updated = await UserPreference.findByIdAndUpdate(id, { categories: categories }, { new: true })
    return res.status(200).json(updated)
  } catch (err) {
    return res.status(500).json({ message: "Failed to update preferences" })
  }
})

router.delete("/:id", async (req, res) => {
  try {
    const id = req.params.id

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid preference id" })
    }

    const row = await UserPreference.findById(id)
    if (!row) {
      return res.status(404).json({ message: "Preference record not found" })
    }

    const isOwner = String(row.userId) === req.user.id
    const isAdmin = req.user.role === "admin"

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Forbidden" })
    }

    await UserPreference.findByIdAndDelete(id)
    return res.status(200).json({ message: "Preference deleted" })
  } catch (err) {
    return res.status(500).json({ message: "Failed to delete preferences" })
  }
})

module.exports = router
