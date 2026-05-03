/**
 * Use Case: GetTasksForEmployee
 * 
 * Orchestrates retrieving the task list for a specific employee.
 */
class GetTasksForEmployee {
  /**
   * @param {import('../../ports/ITaskRepository')} taskRepository 
   */
  constructor(taskRepository) {
    this.taskRepository = taskRepository;
  }

  /**
   * Executes the use case.
   * @param {string} employeeId 
   * @returns {Promise<import('../../domain/Task')[]>}
   */
  async execute(employeeId) {
    // Simply fetch from the repository port
    return await this.taskRepository.findByAssigneeId(employeeId);
  }
}

module.exports = GetTasksForEmployee;
