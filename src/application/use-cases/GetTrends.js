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
  async execute(location, role, days = 7) {
    if (role !== 'Manager' && role !== 'Owner') {
      throw new Error('Unauthorized: Only management can view trends.');
    }

    const today = new Date();
    const startDateObj = new Date();
    startDateObj.setDate(today.getDate() - days);
    
    const startDate = startDateObj.toISOString().split('T')[0];
    const endDate = today.toISOString().split('T')[0];

    // If Owner and no specific location provided, pass null to get aggregate farm data
    const targetLocation = (role === 'Owner' && (!location || location === 'All')) ? null : location;

    return await this.reportRepository.getHistoricalTrends(targetLocation, startDate, endDate);
  }
}

module.exports = GetTrends;
