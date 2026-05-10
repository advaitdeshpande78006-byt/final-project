const express = require("express")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const User = require("../models/User")

const router = express.Router()

router.post("/signup", async (req, res) => {
  try {
    const username = req.body.username
    const email = req.body.email
    const password = req.body.password

    if (!username || !email || !password) {
      return res.status(400).json({ message: "username, email, password required" })
    }

    const emailExists = await User.findOne({ email: email })
    if (emailExists) {
      return res.status(409).json({ message: "Email already registered" })
    }

    const usernameExists = await User.findOne({ username: username })
    if (usernameExists) {
      return res.status(409).json({ message: "Username already taken" })
    }

    const passwordHash = await bcrypt.hash(password, 10)

    let role = "student"
    const userCount = await User.countDocuments()
    if (userCount === 0) {
      role = "admin"
    }

    const adminEmail = process.env.ADMIN_EMAIL
    if (adminEmail) {
      if (email.toLowerCase() === adminEmail.toLowerCase()) {
        role = "admin"
      }
    }

    const user = await User.create({
      username: username,
      email: email,
      passwordHash: passwordHash,
      role: role
    })

    const token = jwt.sign(
      { id: user._id.toString(), role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    )

    return res.status(201).json({
      token: token,
      user: { id: user._id, username: user.username, email: user.email, role: user.role }
    })
  } catch (err) {
    return res.status(500).json({ message: "Signup failed" })
  }
})

router.post("/login", async (req, res) => {
  try {
    const email = req.body.email
    const password = req.body.password

    if (!email || !password) {
      return res.status(400).json({ message: "email and password required" })
    }

    const user = await User.findOne({ email: email })
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" })
    }

    const valid = await bcrypt.compare(password, user.passwordHash)
    if (!valid) {
      return res.status(401).json({ message: "Invalid credentials" })
    }

    const token = jwt.sign(
      { id: user._id.toString(), role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    )

    return res.status(200).json({
      token: token,
      user: { id: user._id, username: user.username, email: user.email, role: user.role }
    })
  } catch (err) {
    return res.status(500).json({ message: "Login failed" })
  }
})

router.post("/logout", async (req, res) => {
  return res.status(200).json({ message: "Logged out" })
})

module.exports = router


