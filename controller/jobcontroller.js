const mongoose = require("mongoose");
const fs = require("fs");
const Job = require("../model/jobModel");
const Application = require("../model/ApplicationModel");

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getJobs = async (req, res) => {
  try {
    const { q, location, type, level, sort } = req.query;
    const filter = {};

    if (q) {
      const r = new RegExp(escape(q), "i");
      filter.$or = [{ title: r }, { company: r }, { skills: r }];
    }
    if (location) filter.location = new RegExp(escape(location), "i");
    if (type) filter.type = { $in: type.split(",") };
    if (level) filter.level = { $in: level.split(",") };

    const order = sort === "title" ? { title: 1 } : { postedAt: -1 };
    const jobs = await Job.find(filter).sort(order);
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getJob = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Job not found" });
    }
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });
    res.json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// আবেদন: ফর্মের ডেটা ডাটাবেজে জমা হবে (লগইন ছাড়াই)
const applyJob = async (req, res) => {
  try {
    const { jobId, name, email, phone, cover } = req.body;

    if (!mongoose.isValidObjectId(jobId)) {
      return res.status(400).json({ message: "Invalid job" });
    }
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (!name || !email || !cover || !req.file) {
      return res
        .status(400)
        .json({ message: "Name, email, cover letter and resume are required" });
    }

    // একই ইমেইল দিয়ে একই জবে ২ বার আবেদন আটকানো
    const cleanEmail = String(email).toLowerCase().trim();
    const already = await Application.findOne({ job: job._id, email: cleanEmail });
    if (already) {
      fs.unlink(req.file.path, () => {}); // আপলোড হওয়া PDF মুছে ফেলা
      return res
        .status(409)
        .json({ message: "You have already applied for this job with this email" });
    }

    await Application.create({
      job: job._id,
      name,
      email: cleanEmail,
      phone,
      cover,
      resume: `/uploads/${req.file.filename}`,
    });

    res.status(201).json({ message: "Application submitted" });
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ message: "You have already applied for this job" });
    }
    res.status(500).json({ message: err.message });
  }
};

// জব পোস্ট (লগইন করা এমপ্লয়ার/অ্যাডমিন)
const createJob = async (req, res) => {
  try {
    const { title, location, type, level, salary, description } = req.body;
    const clean = (v) =>
      Array.isArray(v) ? v.map((s) => String(s).trim()).filter(Boolean) : [];

    if (!title || !location || !type || !level || !description) {
      return res.status(400).json({
        message: "Title, location, type, level and description are required",
      });
    }

    const job = await Job.create({
      title,
      company: req.jobUser.companyName,
      location,
      type,
      level,
      salary,
      skills: clean(req.body.skills),
      requirements: clean(req.body.requirements),
      description,
      postedBy: req.jobUser._id,
    });

    res.status(201).json(job);
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getJobs, getJob, applyJob, createJob };
