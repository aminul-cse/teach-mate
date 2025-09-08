const mongoose = require('mongoose');

const MarkSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  section: {
    type: String,
    required: true
  },
  ctMarks: {
    type: Number,
    min: 0,
    max: 100
  },
  midMarks: {
    type: Number,
    min: 0,
    max: 100
  },
  attendanceMarks: {
    type: Number,
    min: 0,
    max: 100
  },
  finalMarks: {
    type: Number,
    min: 0,
    max: 100
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Mark', MarkSchema);