const express = require("express");
const mongoose = require("mongoose")
const studentModel = require("../models/studentModel")
const courseModel = require("../models/courseModel");
const isAuthenticated = require('../middlewares/auth');
const bcrypt = require("bcryptjs");

const router = express.Router();

router.get("/admin-panel",isAuthenticated, async (req, res) => {

  const courses = await courseModel.find();
  res.render("adminPanel", { courses });
});

router.post("/create-student", isAuthenticated, async function (req, res) {
  const { name, email, password, course } = req.body
  const oldStudent = await studentModel.findOne({ email });

  if (oldStudent) {
    return res.send("already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 10)

  const student = new studentModel({
    name,
    email,
    password: hashedPassword,
    courseEnrolled: course
  })

  await student.save();
  res.redirect("/admin-panel")
})


module.exports = router;
