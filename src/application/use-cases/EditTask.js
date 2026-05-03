/**
 * Use Case: EditTask
 *
 * Orchestrates editing select fields of an existing task by management.
 */
class EditTask {
  /**
   * @param {import('../../ports/ITaskRepository')} taskRepository
   */
  constructor(taskRepository) {
    this.taskRepository = taskRepository;
  }

  /**
   * Executes the use case.
   * @param {string} taskId
   * @param {Object} fields { title?, description?, dueDate?, priority?, category?, assignedTo? }
   * @param {string} callerRole
   * @param {string} callerLocation
   * @returns {Promise<import('../../domain/Task')>}
   */
  async execute(taskId, fields, callerRole, callerLocation) {
    if (callerRole !== 'Manager' && callerRole !== 'Owner') {
      throw new Error('Unauthorized: Only Managers or Owners can edit tasks.');
    }

    const task = await this.taskRepository.findById(taskId);
    if (!task) {
      throw new Error('Task not found.');
    }

    if (callerRole === 'Manager' && task.location !== callerLocation) {
      throw new Error('Managers can only edit tasks at their assigned location.');
    }

    // Whitelist editable fields and validate enums by re-using domain validation
    const allowed = ['title', 'description', 'dueDate', 'priority', 'category', 'assignedTo'];
    const updates = {};
    for (const key of allowed) {
      if (Object.prototype.hasOwnProperty.call(fields, key)) {
        updates[key] = fields[key];
      }
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'priority')) {
      const validPriorities = ['Low', 'Medium', 'High', 'Urgent'];
      if (!validPriorities.includes(updates.priority)) {
        throw new Error(`Invalid priority. Must be one of: ${validPriorities.join(', ')}`);
      }
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'category')) {
      const validCategories = ['Irrigation', 'Planting', 'Harvesting', 'Equipment Maintenance', 'Livestock Care', 'General'];
      if (!validCategories.includes(updates.category)) {
        throw new Error(`Invalid category. Must be one of: ${validCategories.join(', ')}`);
      }
    }

    return await this.taskRepository.update(taskId, updates);
  }
}

module.exports = EditTask;
