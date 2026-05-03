/**
 * Port: ITaskRepository
 *
 * Defines the contract for task data persistence.
 * Any repository adapter must implement these methods.
 */
class ITaskRepository {
  /**
   * Saves a Task entity.
   * @param {import('../../domain/Task')} task The task domain entity to save.
   * @returns {Promise<import('../../domain/Task')>} The saved task entity.
   */
  async save(task) {
    throw new Error('Method not implemented: save(task)');
  }

  /**
   * Finds a task by its ID.
   * @param {string} id The task ID.
   * @returns {Promise<import('../../domain/Task')|null>} The found task or null.
   */
  async findById(id) {
    throw new Error('Method not implemented: findById(id)');
  }

  /**
   * Finds all tasks assigned to a specific employee.
   * @param {string} employeeId The ID of the employee.
   * @returns {Promise<import('../../domain/Task')[]>} List of tasks.
   */
  async findByAssigneeId(employeeId) {
    throw new Error('Method not implemented: findByAssigneeId(employeeId)');
  }

  /**
   * Finds all tasks at a specific location.
   * @param {string} location The location string.
   * @returns {Promise<import('../../domain/Task')[]>} List of tasks.
   */
  async findByLocation(location) {
    throw new Error('Method not implemented: findByLocation(location)');
  }

  /**
   * Finds tasks matching a set of optional filters.
   * @param {{ location?: string, status?: string, category?: string, priority?: string }} filters
   * @returns {Promise<import('../../domain/Task')[]>} List of tasks.
   */
  async findByFilters(filters) {
    throw new Error('Method not implemented: findByFilters(filters)');
  }

  /**
   * Updates select fields of a task by id.
   * @param {string} id
   * @param {Object} fields
   * @returns {Promise<import('../../domain/Task')|null>}
   */
  async update(id, fields) {
    throw new Error('Method not implemented: update(id, fields)');
  }

  /**
   * Deletes a task by id.
   * @param {string} id
   * @returns {Promise<boolean>}
   */
  async deleteById(id) {
    throw new Error('Method not implemented: deleteById(id)');
  }
}

module.exports = ITaskRepository;
