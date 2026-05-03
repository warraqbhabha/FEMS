const mongoose = require('mongoose');

/**
 * Driven Adapter: Mongoose Attendance Schema
 */
const attendanceSchema = new mongoose.Schema({
  employeeId: {
    type: String, // Or ObjectId if strictly linking
    required: true
  },
  markedBy: {
    type: String, // Manager or Owner ID
    required: true
  },
  date: {
    type: String, // YYYY-MM-DD format
    required: true
  },
  status: {
    type: String,
    enum: ['Present', 'Absent', 'Half-day', 'Leave'],
    required: true
  },
  location: {
    type: String,
    required: true
  },
  checkInTime: {
    type: Date,
    default: null
  },
  checkOutTime: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Ensure an employee only has one record per date
attendanceSchema.index({ employeeId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('AttendanceRecord', attendanceSchema);
