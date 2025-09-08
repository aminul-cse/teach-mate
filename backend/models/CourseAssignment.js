const mongoose = require('mongoose');

const CourseAssignmentSchema = new mongoose.Schema({
  teacher: {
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
  studentIdRange: {
    start: {
      type: Number,
      required: true
    },
    end: {
      type: Number,
      required: true
    }
  }
}, {
  timestamps: true
});

// Compound index to ensure unique teacher-course-section combinations
CourseAssignmentSchema.index({ teacher: 1, course: 1, section: 1 }, { unique: true });

module.exports = mongoose.model('CourseAssignment', CourseAssignmentSchema);