const jwt = require("jsonwebtoken");
const JobUser = require("../model/JobUserModel");

const jobProtect = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Please log in first" });
  }
  try {
    const decoded = jwt.verify(header.split(" ")[1], process.env.JOB_JWT_SECRET);
    const user = await JobUser.findById(decoded.id).select("-password");
    if (!user) return res.status(401).json({ message: "User not found" });
    req.jobUser = user;
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

const jobRole = (...roles) => (req, res, next) => {
  if (!req.jobUser || !roles.includes(req.jobUser.role)) {
    return res.status(403).json({ message: "Access denied" });
  }
  next();
};

module.exports = { jobProtect, jobRole };