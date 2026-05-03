const Task = require('../../domain/Task');

/**
 * Use Case: CreateTask
 * 
 * Orchestrates the creation of a new task.
 */
class CreateTask {
  /**
   * @param {import('../../ports/ITaskRepository')} taskRepository 
   */
  constructor(taskRepository) {
    this.taskRepository = taskRepository;
  }

  /**
   * Executes the use case.
   * @param {Object} taskData 
   * @param {string} assignerRole The role of the user creating the task.
   * @returns {Promise<Task>} The created Task entity.
   */
  async execute(taskData, assignerRole) {
    // 1. Validate permissions
    if (assignerRole !== 'Manager' && assignerRole !== 'Owner') {
      throw new Error('Only Managers or Owners can create tasks.');
    }

    // 2. Create Domain Entity (status defaults to 'Pending')
    const task = new Task({
      title: taskData.title,
      description: taskData.description,
      assignedTo: taskData.assignedTo,
      assignedBy: taskData.assignedBy, // Extracted from auth middleware in the adapter
      dueDate: taskData.dueDate,
      location: taskData.location,
      priority: taskData.priority,
      category: taskData.category
    });

    // 3. Persist via the repository port
    const savedTask = await this.taskRepository.save(task);

    return savedTask;
  }
}

module.exports = CreateTask;
