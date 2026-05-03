const mongoose = require('mongoose');

/**
 * Driven Adapter: Mongoose Task Schema
 *
 * Defines the database schema for the Task. This is strictly an adapter and is not
 * exposed to the application or domain layers.
 */
const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  assignedTo: {
    type: String, // Or mongoose.Schema.Types.ObjectId if fully linking, but we keep it simple as String ID
    required: true
  },
  assignedBy: {
    type: String, // Manager or Owner ID
    required: true
  },
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Completed'],
    default: 'Pending'
  },
  dueDate: {
    type: Date
  },
  location: {
    type: String,
    required: true // E.g., 'Dera Haqbahu', 'Khuh Khan Muhammad'
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Urgent'],
    default: 'Medium'
  },
  category: {
    type: String,
    enum: ['Irrigation', 'Planting', 'Harvesting', 'Equipment Maintenance', 'Livestock Care', 'General'],
    default: 'General'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Task', taskSchema);
