const express = require("express");
const router = express.Router();
const Course = require("../models/courseModel");

function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.redirect("/"); 
  }
  next();
}

router.get("/profile/:id", requireAuth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).send("Course not found");

    res.render("studentDashboard", { course });
  } catch (err) {
    console.error("Error loading student dashboard:", err);
    res.status(500).send("Server Error");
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
