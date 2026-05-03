/**
 * Domain Entity: Task
 *
 * Represents a task in the Farm Employee Management System.
 * Contains pure business data and rules.
 */
class Task {
  constructor({
    id = null,
    title,
    description,
    assignedTo,
    assignedBy,
    status = 'Pending',
    dueDate,
    location,
    priority = 'Medium',
    category = 'General'
  }) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.assignedTo = assignedTo; // Employee ID
    this.assignedBy = assignedBy; // Manager/Owner ID

    const validStatuses = ['Pending', 'In Progress', 'Completed'];
    if (!validStatuses.includes(status)) {
      throw new Error(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
    }
    this.status = status;

    this.dueDate = dueDate;
    this.location = location;

    const validPriorities = ['Low', 'Medium', 'High', 'Urgent'];
    if (!validPriorities.includes(priority)) {
      throw new Error(`Invalid priority. Must be one of: ${validPriorities.join(', ')}`);
    }
    this.priority = priority;

    const validCategories = ['Irrigation', 'Planting', 'Harvesting', 'Equipment Maintenance', 'Livestock Care', 'General'];
    if (!validCategories.includes(category)) {
      throw new Error(`Invalid category. Must be one of: ${validCategories.join(', ')}`);
    }
    this.category = category;
  }

  /**
   * Domain rule: A task can only be marked in progress if it is not completed.
   */
  markInProgress() {
    if (this.status === 'Completed') {
      throw new Error('Cannot mark a completed task as in progress.');
    }
    this.status = 'In Progress';
  }

  /**
   * Domain rule: A task can only be marked completed if it is in progress.
   */
  markCompleted() {
    if (this.status !== 'In Progress') {
      throw new Error('Task must be marked "In Progress" before it can be completed.');
    }
    this.status = 'Completed';
  }
}

module.exports = Task;
