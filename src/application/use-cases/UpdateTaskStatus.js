/**
 * Use Case: UpdateTaskStatus
 * 
 * Orchestrates updating the status of an existing task by an employee.
 */
class UpdateTaskStatus {
  /**
   * @param {import('../../ports/ITaskRepository')} taskRepository 
   */
  constructor(taskRepository) {
    this.taskRepository = taskRepository;
  }

  /**
   * Executes the use case.
   * @param {string} taskId 
   * @param {string} employeeId The ID of the employee making the request.
   * @param {string} newStatus "In Progress" or "Completed"
   * @returns {Promise<import('../../domain/Task')>} The updated Task entity.
   */
  async execute(taskId, employeeId, newStatus) {
    // 1. Retrieve the task
    const task = await this.taskRepository.findById(taskId);
    if (!task) {
      throw new Error('Task not found.');
    }

    // 2. Validate ownership
    if (task.assignedTo !== employeeId) {
      throw new Error('You can only update tasks assigned to you.');
    }

    // 3. Update state using domain methods to enforce business rules
    if (newStatus === 'In Progress') {
      task.markInProgress();
    } else if (newStatus === 'Completed') {
      task.markCompleted();
    } else {
      throw new Error('Invalid status update request.');
    }

    // 4. Persist the updated entity
    const savedTask = await this.taskRepository.save(task);

    return savedTask;
  }
}

module.exports = UpdateTaskStatus;
