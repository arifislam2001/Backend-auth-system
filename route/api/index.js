const express = require("express");
const router = express.Router();

const authroute = require("./authrouter");
const productRoute = require("./productRoute");
const paymentrouter = require("./paymentrouter");
const dashboardroute = require("./dashboardroute");
const taskrouter = require("./taskrouter");
const jobRouter = require("./jobroute");
const jobAuthRoute = require("./jobauthroute");

router.use("/auth", authroute);
router.use("/product", productRoute);
router.use("/payment", paymentrouter);
router.use("/dashboard", dashboardroute);
router.use("/task", taskrouter);
router.use("/jobs", jobRouter);
router.use("/job-auth", jobAuthRoute);

module.exports = router;