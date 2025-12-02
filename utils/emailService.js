const nodemailer = require('nodemailer');
require('dotenv').config();

// Configure email transporter
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

// Send password reset email
async function sendPasswordResetEmail(email, resetToken, userType) {
  const resetLink = `${process.env.BASE_URL || 'https://lms.hustlerxero.in'}/reset-password?token=${resetToken}&type=${userType}`;
  
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Password Reset Request - Hustler.XERO LMS',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2F2E41;">Password Reset Request</h2>
        <p>You requested to reset your password for Hustler.XERO LMS.</p>
        <p>Click the button below to reset your password:</p>
        <a href="${resetLink}" style="display: inline-block; background: #007BFF; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0;">Reset Password</a>
        <p>Or copy and paste this link into your browser:</p>
        <p style="color: #666; word-break: break-all;">${resetLink}</p>
        <p style="color: #999; font-size: 12px; margin-top: 30px;">This link will expire in 1 hour. If you didn't request this, please ignore this email.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Email sending failed:', error);
    return { success: false, error: error.message };
  }
}

// Send welcome email to new student
async function sendWelcomeEmail(email, name, tempPassword) {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Welcome to Hustler.XERO LMS',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2F2E41;">Welcome to Hustler.XERO LMS!</h2>
        <p>Hi ${name},</p>
        <p>Your account has been created successfully. Here are your login credentials:</p>
        <div style="background: #f8f9fa; padding: 15px; border-radius: 6px; margin: 20px 0;">
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Temporary Password:</strong> ${tempPassword}</p>
        </div>
        <p>Please login and change your password immediately.</p>
        <a href="${process.env.BASE_URL || 'https://lms.hustlerxero.in'}" style="display: inline-block; background: #007BFF; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0;">Login Now</a>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Email sending failed:', error);
    return { success: false, error: error.message };
  }
}

// Send approval notification
async function sendApprovalEmail(email, name) {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Account Approved - Hustler.XERO LMS',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2F2E41;">Account Approved!</h2>
        <p>Hi ${name},</p>
        <p>Great news! Your account has been approved by the administrator.</p>
        <p>You can now login and access your courses.</p>
        <a href="${process.env.BASE_URL || 'https://lms.hustlerxero.in'}" style="display: inline-block; background: #007BFF; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0;">Login Now</a>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Email sending failed:', error);
    return { success: false, error: error.message };
  }
}

module.exports = {
  sendPasswordResetEmail,
  sendWelcomeEmail,
  sendApprovalEmail,
};
