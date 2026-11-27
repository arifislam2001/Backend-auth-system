const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const jobController = require("../../controller/jobcontroller");
const { protect: jobProtect, jobRole } = require("../../middleware/authMiddleware");

const router = express.Router();

const uploadDir = path.join(__dirname, "..", "..", "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}.pdf`),
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") return cb(null, true);
    cb(new Error("Only PDF files are allowed"));
  },
});

router.get("/", jobController.getJobs);
router.post("/apply", upload.single("resume"), jobController.applyJob);
router.get("/:id", jobController.getJob);
router.post("/", jobProtect, jobRole("company"), jobController.createJob);


module.exports = router;