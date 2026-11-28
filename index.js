require('dotenv').config({ debug: true });
const dns = require("node:dns").setServers(["8.8.8.8", "1.1.1.1"]);

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const cookieParser = require("cookie-parser");
const bcrypt = require("bcrypt")
const router = require("./route/index.js");
const dbconfig = require("./config/dbconfig");


const app = express();

const allowedOrigins = [
  "http://localhost:3000",
  ...(process.env.CLIENT_URL || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
];

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));
app.use(express.json());

app.use(cookieParser());
app.use(router);
app.use('/uploads', express.static('uploads'));

const PORT = process.env.PORT || 9000;

dbconfig();



app.get("/product", (req, res) => {
  res.send("Product route");
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server is running : ${PORT}`);
});

