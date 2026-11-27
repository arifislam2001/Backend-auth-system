const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    type: { type: String, required: true },
    level: { type: String, required: true },
    salary: { type: String },
    skills: { type: [String], default: [] },
    requirements: { type: [String], default: [] },
    description: { type: String, required: true },
    postedAt: { type: Date, default: Date.now },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: "JobUser" },
  },
  { timestamps: true }
);

jobSchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.id = String(ret._id);
    ret.postedDays = ret.postedAt
      ? Math.max(0, Math.floor((Date.now() - new Date(ret.postedAt).getTime()) / 86400000))
      : 0;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.models.Job || mongoose.model("Job", jobSchema);