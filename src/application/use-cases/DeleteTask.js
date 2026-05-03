/**
 * Use Case: DeleteTask
 *
 * Orchestrates deleting a task. Authorized for Manager (own location) or Owner.
 */
class DeleteTask {
  /**
   * @param {import('../../ports/ITaskRepository')} taskRepository
   */
  constructor(taskRepository) {
    this.taskRepository = taskRepository;
  }

  /**
   * Executes the use case.
   * @param {string} taskId
   * @param {string} callerRole
   * @param {string} callerLocation
   * @returns {Promise<boolean>}
   */
  async execute(taskId, callerRole, callerLocation) {
    if (callerRole !== 'Manager' && callerRole !== 'Owner') {
      throw new Error('Unauthorized: Only Managers or Owners can delete tasks.');
    }

    const task = await this.taskRepository.findById(taskId);
    if (!task) {
      throw new Error('Task not found.');
    }

    if (callerRole === 'Manager' && task.location !== callerLocation) {
      throw new Error('Managers can only delete tasks at their assigned location.');
    }

    return await this.taskRepository.deleteById(taskId);
  }
}

module.exports = DeleteTask;
