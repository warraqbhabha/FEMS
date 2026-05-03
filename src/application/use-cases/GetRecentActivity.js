/**
 * Use Case: GetRecentActivity
 *
 * Retrieves a recent activity feed (attendance check-ins, task creations, task completions).
 */
class GetRecentActivity {
  /**
   * @param {import('../../ports/IReportRepository')} reportRepository
   */
  constructor(reportRepository) {
    this.reportRepository = reportRepository;
  }

  /**
   * Executes the use case.
   * @param {string} location
   * @param {number} limit
   * @param {string} callerRole
   * @param {string} callerLocation
   */
  async execute(location, limit, callerRole, callerLocation) {
    if (callerRole !== 'Manager' && callerRole !== 'Owner') {
      throw new Error('Unauthorized: Only management can view the activity feed.');
    }

    let targetLocation = location;

    if (callerRole === 'Manager') {
      if (!targetLocation) {
        targetLocation = callerLocation;
      } else if (targetLocation !== callerLocation) {
        throw new Error('Managers can only view activity for their assigned location.');
      }
    } else {
      if (!targetLocation || targetLocation === 'All') {
        targetLocation = null;
      }
    }

    return await this.reportRepository.getRecentActivity({
      location: targetLocation,
      limit: limit || 20
    });
  }
}

module.exports = GetRecentActivity;
