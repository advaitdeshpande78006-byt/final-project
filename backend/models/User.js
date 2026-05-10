const mongoose = require("mongoose")

const UserSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, trim: true, unique: true },
    email: { type: String, required: true, trim: true, unique: true },
    passwordHash: { type: String, required: true },
    profileImage: { type: String, default: "" },
    role: { type: String, enum: ["student", "host", "admin"], default: "student" }
  },
  { timestamps: true }
)

module.exports = mongoose.model("User", UserSchema)

