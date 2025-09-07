const express = require("express");
const bcrypt = require("bcrypt");
const session = require("express-session");
const studentModel = require("../models/studentModel")
const router = express.Router();

router.get("/profile", async (req, res) => {
  try {
    if (!req.session || !req.session.userId) {
      return res.redirect("/"); 
    }

    const student = await studentModel.findById(req.session.userId).populate("courseEnrolled");

    if (!student) {
      return res.redirect("/");
    }

    const courses = student.courseEnrolled || [];

    res.render("studentProfile", { student, courses });
  } catch (err) {
    console.error("Error loading profile:", err);
    res.status(500).send("Internal Server Error");
  }
});

router.get("/logout", (req, res) => {
  req.session.destroy(err => {
    if (err) {
      console.error("Error destroying session:", err);
      return res.status(500).send("Could not log out. Try again.");
    }

    // Clear the cookie
    res.clearCookie("connect.sid"); 
    res.redirect("/"); 
  });
});


module.exports = router;