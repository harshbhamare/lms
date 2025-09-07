const express = require("express");
const bcrypt = require("bcrypt");
const session = require("express-session");
const studentModel = require("../models/studentModel")
const router = express.Router();

router.get("/", async (req, res) => {
  res.render("index");
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const enrolledStudent = await studentModel.findOne({ email });
    if (!enrolledStudent) {
      return res.status(401).send("Invalid email or password");
    }

    const isMatch = await bcrypt.compare(password, enrolledStudent.password);
    if (!isMatch) {
      return res.status(401).send("Invalid email or password");
    }

    const ip =
      req.headers["x-forwarded-for"] || req.connection.remoteAddress || req.ip;

    enrolledStudent.devices = enrolledStudent.devices || [];

    const existingDevice = enrolledStudent.devices.find(
      (d) => d.deviceId === ip
    );
    if (existingDevice) {
      existingDevice.lastLogin = new Date();
    } else {
      if (enrolledStudent.devices.length >= enrolledStudent.maxDevices) {
        enrolledStudent.devices.shift();
      }
      // add new device
      enrolledStudent.devices.push({
        deviceId: ip,
        lastLogin: new Date(),
      });
    }

    await enrolledStudent.save();

    req.session.userId = enrolledStudent._id;

    res.redirect("/profile");
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).send("Server error");
  }
});


module.exports = router;