const express = require('express');
const Attendance = require('../models/Attendance');
const Mark = require('../models/Mark');
const User = require('../models/User');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Apply auth middleware to all routes
router.use(auth);
router.use(requireRole(['teacher']));

// Get assigned courses and sections
router.get('/assigned', async (req, res) => {
  try {
    const teacher = await User.findById(req.user.id)
      .populate('assignedCourses')
      .select('assignedCourses assignedSections');
    
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }
    
    // Return both the raw arrays and a combined array
    res.json({
      assignedCourses: teacher.assignedCourses || [],
      assignedSections: teacher.assignedSections || [],
      courseSections: teacher.assignedCourses ? teacher.assignedCourses.map((course, index) => ({
        courseId: course._id,
        courseName: course.name,
        courseCode: course.code,
        section: teacher.assignedSections[index]
      })) : []
    });
  } catch (error) {
    console.error('Error in assigned endpoint:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get students for a course and section
router.get('/students/:courseId/:section', async (req, res) => {
  try {
    const { courseId, section } = req.params;
    
    // Check if the teacher is assigned to this course and section
    const teacher = await User.findById(req.user.id);
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }
    
    const courseIndex = teacher.assignedCourses.findIndex(c => c.toString() === courseId);
    
    if (courseIndex === -1 || teacher.assignedSections[courseIndex] !== section) {
      return res.status(403).json({ message: 'Not authorized for this course/section' });
    }
    
    const students = await User.find({ 
      role: 'student',
      course: courseId,
      section: section
    }).select('name studentId');
    
    res.json(students);
  } catch (error) {
    console.error('Error in students endpoint:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Take attendance
router.post('/attendance', async (req, res) => {
  try {
    const { studentId, courseId, section, status, date } = req.body;
    
    // Check if the teacher is assigned to this course and section
    const teacher = await User.findById(req.user.id);
    const courseIndex = teacher.assignedCourses.findIndex(c => c.toString() === courseId);
    
    if (courseIndex === -1 || teacher.assignedSections[courseIndex] !== section) {
      return res.status(403).json({ message: 'Not authorized for this course/section' });
    }
    
    // Create or update attendance
    let attendance = await Attendance.findOne({
      student: studentId,
      course: courseId,
      section,
      date: new Date(date)
    });
    
    if (attendance) {
      attendance.status = status;
      await attendance.save();
    } else {
      attendance = new Attendance({
        student: studentId,
        course: courseId,
        section,
        date: new Date(date),
        status
      });
      await attendance.save();
    }
    
    res.json({ message: 'Attendance recorded successfully' });
  } catch (error) {
    console.error('Error recording attendance:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add marks
router.post('/marks', async (req, res) => {
  try {
    const { studentId, courseId, section, ctMarks, midMarks, attendanceMarks, finalMarks } = req.body;
    
    // Check if the teacher is assigned to this course and section
    const teacher = await User.findById(req.user.id);
    const courseIndex = teacher.assignedCourses.findIndex(c => c.toString() === courseId);
    
    if (courseIndex === -1 || teacher.assignedSections[courseIndex] !== section) {
      return res.status(403).json({ message: 'Not authorized for this course/section' });
    }
    
    // Create or update marks
    let marks = await Mark.findOne({
      student: studentId,
      course: courseId,
      section
    });
    
    if (marks) {
      if (ctMarks !== undefined) marks.ctMarks = ctMarks;
      if (midMarks !== undefined) marks.midMarks = midMarks;
      if (attendanceMarks !== undefined) marks.attendanceMarks = attendanceMarks;
      if (finalMarks !== undefined) marks.finalMarks = finalMarks;
      await marks.save();
    } else {
      marks = new Mark({
        student: studentId,
        course: courseId,
        section,
        ctMarks,
        midMarks,
        attendanceMarks,
        finalMarks
      });
      await marks.save();
    }
    
    res.json({ message: 'Marks recorded successfully' });
  } catch (error) {
    console.error('Error recording marks:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;