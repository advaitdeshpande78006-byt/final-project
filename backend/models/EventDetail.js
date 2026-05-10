const mongoose = require("mongoose")

const EventDetailSchema = new mongoose.Schema(
  {
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true, unique: true },
    description: { type: String, default: "" },
    imageUrl: { type: String, default: "" }
  },
  { timestamps: true }
)

module.exports = mongoose.model("EventDetail", EventDetailSchema)
