const mongoose = require("mongoose")

const RSVPSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    bringingFriends: { type: Boolean, default: false },
    friendsCount: { type: Number, default: 0, min: 0 }
  },
  { timestamps: true }
)

RSVPSchema.index({ userId: 1, eventId: 1 }, { unique: true })

module.exports = mongoose.model("RSVP", RSVPSchema)
