const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const AdminModel = require('../models/AdminModel');
const StudentModel = require('../models/studentModel');
const ResetToken = require('../models/resetTokenModel');

// Reset Password Page
router.get('/', async (req, res) => {
  const { token, type } = req.query;

  if (!token || !type) {
    return res.render('reset-password', { 
      error: 'Invalid reset link.',
      token: null,
      type: null 
    });
  }

  try {
    // Verify token exists and not expired
    const resetToken = await ResetToken.findOne({ 
      token, 
      userType: type,
      expiresAt: { $gt: new Date() }
    });

    if (!resetToken) {
      return res.render('reset-password', { 
        error: 'Reset link is invalid or has expired.',
        token: null,
        type: null 
      });
    }

    res.render('reset-password', { 
      error: null,
      token,
      type 
    });

  } catch (err) {
    console.error('Reset password error:', err);
    return res.render('reset-password', { 
      error: 'Something went wrong. Please try again.',
      token: null,
      type: null 
    });
  }
});

// Handle Password Reset
router.post('/', async (req, res) => {
  const { token, type, password, confirmPassword } = req.body;

  if (password !== confirmPassword) {
    return res.render('reset-password', { 
      error: 'Passwords do not match.',
      token,
      type 
    });
  }

  if (password.length < 6) {
    return res.render('reset-password', { 
      error: 'Password must be at least 6 characters long.',
      token,
      type 
    });
  }

  try {
    // Verify token
    const resetToken = await ResetToken.findOne({ 
      token, 
      userType: type,
      expiresAt: { $gt: new Date() }
    });

    if (!resetToken) {
      return res.render('reset-password', { 
        error: 'Reset link is invalid or has expired.',
        token: null,
        type: null 
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Update user password
    if (type === 'admin') {
      await AdminModel.findOneAndUpdate(
        { email: resetToken.email },
        { password: hashedPassword }
      );
    } else {
      await StudentModel.findOneAndUpdate(
        { email: resetToken.email },
        { password: hashedPassword }
      );
    }

    // Delete used token
    await ResetToken.deleteOne({ _id: resetToken._id });

    // Redirect to login with success message
    if (type === 'admin') {
      return res.redirect('/login-admin?reset=success');
    } else {
      return res.redirect('/?reset=success');
    }

  } catch (err) {
    console.error('Reset password error:', err);
    return res.render('reset-password', { 
      error: 'Something went wrong. Please try again.',
      token,
      type 
    });
  }
});

module.exports = router;
