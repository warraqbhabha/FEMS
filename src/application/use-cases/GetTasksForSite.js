/**
 * Use Case: GetTasksForSite
 *
 * Orchestrates retrieving tasks for a site, with optional filters.
 */
class GetTasksForSite {
  /**
   * @param {import('../../ports/ITaskRepository')} taskRepository
   */
  constructor(taskRepository) {
    this.taskRepository = taskRepository;
  }

  /**
   * Executes the use case.
   * @param {Object} filters { location, status, category, priority }
   * @param {string} callerRole
   * @param {string} callerLocation
   * @returns {Promise<import('../../domain/Task')[]>}
   */
  async execute(filters, callerRole, callerLocation) {
    if (callerRole !== 'Manager' && callerRole !== 'Owner') {
      throw new Error('Unauthorized: Only management can view site tasks.');
    }

    let location = filters.location;

    if (callerRole === 'Manager') {
      // Manager defaults to own location, cannot query others or "All"
      if (!location) {
        location = callerLocation;
      } else if (location !== callerLocation) {
        throw new Error('Managers can only view tasks for their assigned location.');
      }
    } else {
      // Owner: "All" or undefined means no location filter
      if (location === 'All') {
        location = undefined;
      }
    }

    return await this.taskRepository.findByFilters({
      location,
      status: filters.status,
      category: filters.category,
      priority: filters.priority
    });
  }
}

module.exports = GetTasksForSite;
