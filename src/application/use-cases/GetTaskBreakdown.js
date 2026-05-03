/**
 * Use Case: GetTaskBreakdown
 *
 * Retrieves counts of tasks by category and by priority within a window.
 */
class GetTaskBreakdown {
  /**
   * @param {import('../../ports/IReportRepository')} reportRepository
   */
  constructor(reportRepository) {
    this.reportRepository = reportRepository;
  }

  /**
   * Executes the use case.
   * @param {string} location
   * @param {number} days
   * @param {string} callerRole
   * @param {string} callerLocation
   */
  async execute(location, days, callerRole, callerLocation, tz = '+00:00') {
    if (callerRole !== 'Manager' && callerRole !== 'Owner') {
      throw new Error('Unauthorized: Only management can view task breakdowns.');
    }

    let targetLocation = location;

    if (callerRole === 'Manager') {
      if (!targetLocation) {
        targetLocation = callerLocation;
      } else if (targetLocation !== callerLocation) {
        throw new Error('Managers can only view breakdowns for their assigned location.');
      }
    } else {
      if (!targetLocation || targetLocation === 'All') {
        targetLocation = null;
      }
    }

    const { localTodayString, localDateMinusDays } = require('../../lib/tz');
    const endDate = localTodayString(tz);
    const startDate = localDateMinusDays(days || 30, tz);

    return await this.reportRepository.getTaskBreakdown({
      location: targetLocation,
      startDate,
      endDate,
      tz
    });
  }
}

module.exports = GetTaskBreakdown;
