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
  async execute(location, days, limit, callerRole, callerLocation) {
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

    const today = new Date();
    const startDateObj = new Date();
    startDateObj.setDate(today.getDate() - (days || 30));

    const startDate = startDateObj.toISOString().split('T')[0];
    const endDate = today.toISOString().split('T')[0];

    return await this.reportRepository.getLeaderboard({
      location: targetLocation,
      startDate,
      endDate,
      limit: limit || 10
    });
  }
}

module.exports = GetLeaderboard;
