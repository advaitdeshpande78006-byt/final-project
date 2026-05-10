const mongoose = require("mongoose")

const HostApplicationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    reason: { type: String, required: true, trim: true },
    experience: { type: String, default: "", trim: true },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" }
  },
  { timestamps: true }
)

module.exports = mongoose.model("HostApplication", HostApplicationSchema)

