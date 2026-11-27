const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const JobUser = require("../model/jobUserModel");

const signToken = (user) => {
  if (!process.env.JOB_JWT_SECRET) {
    throw new Error("JOB_JWT_SECRET is missing in .env");
  }
  return jwt.sign({ id: user._id }, process.env.JOB_JWT_SECRET, { expiresIn: "7d" });
};

const publicUser = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  companyName: u.companyName,
});

const register = async (req, res) => {
  try {
    const { name, email, password, role, companyName } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const cleanEmail = String(email).toLowerCase().trim();
    if (await JobUser.findOne({ email: cleanEmail })) {
      return res.status(409).json({ message: "Email already exists" });
    }

    const finalRole = role === "company" ? "company" : "seeker";
    const user = await JobUser.create({
      name,
      email: cleanEmail,
      password: await bcrypt.hash(password, 10),
      role: finalRole,
      companyName: finalRole === "company" ? companyName || name : undefined,
    });

    res.status(201).json({
      message: "Account created",
      token: signToken(user),
      user: publicUser(user),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await JobUser.findOne({ email: String(email).toLowerCase().trim() });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({ message: "Logged in", token: signToken(user), user: publicUser(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const me = (req, res) => res.json({ user: publicUser(req.jobUser) });

module.exports = { register, login, me };