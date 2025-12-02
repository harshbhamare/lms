const express = require('express');
const router = express.Router();
const StudentModel = require('../models/studentModel');
const CourseModel = require('../models/courseModel');
const isAuthenticated = require('../middlewares/auth');
const { sendApprovalEmail } = require('../utils/emailService');

// Get all students
router.get('/students', isAuthenticated, async (req, res) => {
  try {
    const students = await StudentModel.find().populate('courseEnrolled').sort({ createdAt: -1 });
    const courses = await CourseModel.find();
    res.render('student-management', { students, courses });
  } catch (err) {
    console.error('Error fetching students:', err);
    res.status(500).send('Failed to load students');
  }
});

// Approve student
router.post('/students/:id/approve', isAuthenticated, async (req, res) => {
  try {
    const student = await StudentModel.findByIdAndUpdate(
      req.params.id,
      { isApproved: true },
      { new: true }
    );

    if (student) {
      await sendApprovalEmail(student.email, student.name);
    }

    res.redirect('/admin/students');
  } catch (err) {
    console.error('Error approving student:', err);
    res.status(500).send('Failed to approve student');
  }
});

// Toggle student active status
router.post('/students/:id/toggle-status', isAuthenticated, async (req, res) => {
  try {
    const student = await StudentModel.findById(req.params.id);
    student.isActive = !student.isActive;
    await student.save();
    res.redirect('/admin/students');
  } catch (err) {
    console.error('Error toggling student status:', err);
    res.status(500).send('Failed to update student status');
  }
});

// Add course access
router.post('/students/:id/add-course', isAuthenticated, async (req, res) => {
  try {
    const { courseId } = req.body;
    const student = await StudentModel.findById(req.params.id);
    
    if (!student.courseEnrolled.includes(courseId)) {
      student.courseEnrolled.push(courseId);
      await student.save();
    }
    
    res.redirect('/admin/students');
  } catch (err) {
    console.error('Error adding course:', err);
    res.status(500).send('Failed to add course');
  }
});

// Remove course access
router.post('/students/:id/remove-course', isAuthenticated, async (req, res) => {
  try {
    const { courseId } = req.body;
    const student = await StudentModel.findById(req.params.id);
    
    student.courseEnrolled = student.courseEnrolled.filter(
      c => c.toString() !== courseId
    );
    await student.save();
    
    res.redirect('/admin/students');
  } catch (err) {
    console.error('Error removing course:', err);
    res.status(500).send('Failed to remove course');
  }
});

// Delete student
router.post('/students/:id/delete', isAuthenticated, async (req, res) => {
  try {
    await StudentModel.findByIdAndDelete(req.params.id);
    res.redirect('/admin/students');
  } catch (err) {
    console.error('Error deleting student:', err);
    res.status(500).send('Failed to delete student');
  }
});

module.exports = router;
