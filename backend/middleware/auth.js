const jwt = require("jsonwebtoken")

function parseBearer(header) {
  if (!header) {
    return null
  }

  const parts = header.split(" ")
  if (parts.length !== 2) {
    return null
  }

  if (parts[0] !== "Bearer") {
    return null
  }

  return parts[1]
}

function auth(req, res, next) {
  const token = parseBearer(req.headers.authorization)

  if (!token) {
    return res.status(401).json({ message: "Authorization required" })
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = { id: decoded.id, role: decoded.role }
    return next()
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" })
  }
}

function optionalAuth(req, res, next) {
  const token = parseBearer(req.headers.authorization)

  if (!token) {
    return next()
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = { id: decoded.id, role: decoded.role }
    return next()
  } catch (err) {
    return next()
  }
}

function requireRole(roles) {
  return function roleCheck(req, res, next) {
    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" })
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden" })
    }

    return next()
  }
}

module.exports = { auth, optionalAuth, requireRole }

