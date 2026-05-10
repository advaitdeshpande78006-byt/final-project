const mongoose = require("mongoose")

const SavedEventSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    note: { type: String, default: "" },
    notify: { type: Boolean, default: false }
  },
  { timestamps: true }
)

SavedEventSchema.index({ userId: 1, eventId: 1 }, { unique: true })

module.exports = mongoose.model("SavedEvent", SavedEventSchema)
