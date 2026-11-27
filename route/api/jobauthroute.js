const express = require("express");
const router = express.Router();
const { register, login, me } = require("../../controller/jobauthcontroller");
const { jobProtect } = require("../../middleware/jobAuth");

router.post("/register", register);
router.post("/login", login);
router.get("/me", jobProtect, me);

module.exports = router;