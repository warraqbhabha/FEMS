const mongoose = require('mongoose');

/**
 * Driven Adapter: Mongoose Announcement Schema
 *
 * Defines the database schema for the Announcement. This is strictly an adapter and is not
 * exposed to the application or domain layers.
 */
const announcementSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  body: {
    type: String,
    required: true,
    trim: true
  },
  postedBy: {
    type: String, // User ID
    required: true
  },
  postedByName: {
    type: String,
    required: true,
    trim: true
  },
  scope: {
    type: String,
    required: true,
    enum: ['All', 'Dera Haqbahu', 'Khuh Khan Muhammad']
  }
}, {
  timestamps: true
});

announcementSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Announcement', announcementSchema);
