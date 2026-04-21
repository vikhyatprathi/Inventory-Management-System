const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");

router.post("/login", (req, res) => {
  const { email, password } = req.body;

  // Demo login (no DB for simplicity)
  if (email === "admin@gmail.com" && password === "1234") {
    const token = jwt.sign({ role: "admin" }, process.env.JWT_SECRET);
    return res.json({ token });
  }

  res.status(400).json({ msg: "Invalid credentials" });
});

module.exports = router;