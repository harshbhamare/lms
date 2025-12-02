const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const StudentModel = require('../models/studentModel');

// Student Registration Page
router.get('/', (req, res) => {
  res.render('student-registration', { error: null, success: null });
});

// Handle Student Registration
router.post('/', async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;

  if (password !== confirmPassword) {
    return res.render('student-registration', { 
      error: 'Passwords do not match.',
      success: null 
    });
  }

  if (password.length < 6) {
    return res.render('student-registration', { 
      error: 'Password must be at least 6 characters long.',
      success: null 
    });
  }

  try {
    const existingStudent = await StudentModel.findOne({ email });
    if (existingStudent) {
      return res.render('student-registration', { 
        error: 'Email already registered.',
        success: null 
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newStudent = new StudentModel({
      name,
      email,
      password: hashedPassword,
      isApproved: false,
      isActive: true,
    });

    await newStudent.save();

    return res.render('student-registration', { 
      error: null,
      success: 'Registration successful! Please wait for admin approval to access your account.' 
    });

  } catch (err) {
    console.error('Registration error:', err);
    return res.render('student-registration', { 
      error: 'Something went wrong. Please try again.',
      success: null 
    });
  }
});

module.exports = router;
