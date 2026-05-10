const mongoose = require("mongoose")

const EventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    date: { type: String, required: true, trim: true },
    time: { type: String, required: true, trim: true },
    organizer: { type: String, required: true, trim: true },
    campusSection: { type: String, required: true, trim: true },
    approved: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
  },
  { timestamps: true }
)

module.exports = mongoose.model("Event", EventSchema)

