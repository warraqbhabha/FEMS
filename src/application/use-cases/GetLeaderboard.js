/**
 * Use Case: GetLeaderboard
 *
 * Retrieves top N employees ranked by combined attendance + task completion score.
 */
class GetLeaderboard {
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
   * @param {number} limit
   * @param {string} callerRole
   * @param {string} callerLocation
   */
  async execute(location, days, limit, callerRole, callerLocation, tz = '+00:00') {
    if (callerRole !== 'Manager' && callerRole !== 'Owner') {
      throw new Error('Unauthorized: Only management can view the leaderboard.');
    }

    let targetLocation = location;

    if (callerRole === 'Manager') {
      if (!targetLocation) {
        targetLocation = callerLocation;
      } else if (targetLocation !== callerLocation) {
        throw new Error('Managers can only view the leaderboard for their assigned location.');
      }
    } else {
      // Owner: empty/All means no location filter
      if (!targetLocation || targetLocation === 'All') {
        targetLocation = null;
      }
    }

    const { localTodayString, localDateMinusDays } = require('../../lib/tz');
    const endDate = localTodayString(tz);
    const startDate = localDateMinusDays(days || 30, tz);

    return await this.reportRepository.getLeaderboard({
      location: targetLocation,
      startDate,
      endDate,
      limit: limit || 10,
      tz
    });
  }
}

module.exports = GetLeaderboard;
