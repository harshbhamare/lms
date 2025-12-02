const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const bcrypt = require('bcrypt');
const AdminModel = require('../models/AdminModel');
const StudentModel = require('../models/studentModel');
const ResetToken = require('../models/resetTokenModel');
const { sendPasswordResetEmail } = require('../utils/emailService');

// Forgot Password Page
router.get('/', (req, res) => {
  res.render('forgot-password', { error: null, success: null });
});

// Handle Forgot Password Request
router.post('/', async (req, res) => {
  const { email, userType } = req.body;

  try {
    let user;
    if (userType === 'admin') {
      user = await AdminModel.findOne({ email });
    } else {
      user = await StudentModel.findOne({ email });
    }

    if (!user) {
      return res.render('forgot-password', { 
        error: 'No account found with this email address.',
        success: null 
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    
    // Save token to database
    await ResetToken.create({
      email,
      token: resetToken,
      userType,
    });

    // Send email
    const emailResult = await sendPasswordResetEmail(email, resetToken, userType);
    
    if (emailResult.success) {
      return res.render('forgot-password', { 
        error: null,
        success: 'Password reset link has been sent to your email.' 
      });
    } else {
      return res.render('forgot-password', { 
        error: 'Failed to send email. Please try again later.',
        success: null 
      });
    }

  } catch (err) {
    console.error('Forgot password error:', err);
    return res.render('forgot-password', { 
      error: 'Something went wrong. Please try again.',
      success: null 
    });
  }
});

module.exports = router;
