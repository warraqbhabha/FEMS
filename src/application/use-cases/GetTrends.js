/**
 * Use Case: GetTrends
 * 
 * Orchestrates fetching historical trends for dashboards.
 */
class GetTrends {
  /**
   * @param {import('../../ports/IReportRepository')} reportRepository 
   */
  constructor(reportRepository) {
    this.reportRepository = reportRepository;
  }

  /**
   * Executes the use case.
   * @param {string} location 
   * @param {string} role 
   * @param {number} days 
   */
  async execute(location, role, days = 7, tz = '+00:00') {
    if (role !== 'Manager' && role !== 'Owner') {
      throw new Error('Unauthorized: Only management can view trends.');
    }

    const { localTodayString, localDateMinusDays } = require('../../lib/tz');
    const endDate = localTodayString(tz);
    const startDate = localDateMinusDays(days, tz);

    // If Owner and no specific location provided, pass null to get aggregate farm data
    const targetLocation = (role === 'Owner' && (!location || location === 'All')) ? null : location;

    return await this.reportRepository.getHistoricalTrends(targetLocation, startDate, endDate, tz);
  }
}

module.exports = GetTrends;
