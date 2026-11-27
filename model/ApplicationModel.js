const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: String,
    cover: { type: String, required: true },
    resume: { type: String, required: true },
    status: { type: String, enum: ["pending", "shortlisted", "rejected"], default: "pending" },
  },
  { timestamps: true }
);

applicationSchema.index({ job: 1, email: 1 }, { unique: true });

module.exports = mongoose.model("Application", applicationSchema);