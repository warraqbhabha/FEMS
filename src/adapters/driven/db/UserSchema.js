const mongoose = require('mongoose');

/**
 * Driven Adapter: Mongoose User Schema
 * 
 * Defines the database schema for the User. This is strictly an adapter and is not
 * exposed to the application or domain layers.
 */
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  role: {
    type: String,
    required: true,
    enum: ['Owner', 'Manager', 'Employee']
  },
  phoneNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  passwordHash: {
    type: String,
    required: true
  },
  assignedLocation: {
    type: String,
    required: true,
    enum: ['Dera Haqbahu', 'Khuh Khan Muhammad', 'All']
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('User', userSchema);
