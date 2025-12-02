const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const dotenv = require('dotenv');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const app = express();

const dbURI = process.env.MONGO_URI; 

if (!dbURI) {
    console.error('FATAL ERROR: MONGO_URI is not defined in the .env file.');
    process.exit(1);
}

mongoose.connect(dbURI)
    .then(() => console.log('MongoDB connected successfully'))
    .catch(err => {
        console.error('MongoDB connection failed:', err);
        process.exit(1);
    });


// Middleware
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "../views"));
app.use(express.static(path.join(__dirname, "../public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

app.use(
  session({
    secret: "hustlerxero_secret_key", // change to strong secret
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 day
  })
);

const adminRouter = require("../routes/adminRouter")
const mentorRouter = require("../routes/mentorPanel")
const homeRouter = require("../routes/homeRouter")
const profileRouter = require("../routes/studentProfile")
const dashboardRouter = require("../routes/studentDashboard")
const adminLogin = require("../routes/adminLogin")
const adminSignup = require("../routes/adminSignup")
const forgotPassword = require("../routes/forgotPassword")
const resetPassword = require("../routes/resetPassword")
const studentRegistration = require("../routes/studentRegistration")
const studentManagement = require("../routes/studentManagement")

app.use("/", adminRouter)
app.use("/", mentorRouter)
app.use("/", homeRouter)
app.use("/", profileRouter)
app.use("/", dashboardRouter)
app.use("/login-admin", adminLogin);
app.use("/signup-admin", adminSignup);
app.use("/forgot-password", forgotPassword);
app.use("/reset-password", resetPassword);
app.use("/register", studentRegistration);
app.use("/admin", studentManagement);


// Start server
// const PORT = process.env.PORT || 3000;
// app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));

module.exports = app;