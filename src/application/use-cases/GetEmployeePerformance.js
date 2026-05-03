const EmployeePerformanceReport = require('../../domain/value-objects/EmployeePerformanceReport');

/**
 * Use Case: GetEmployeePerformance
 * 
 * Fetches historical data to calculate an employee's overall performance.
 */
class GetEmployeePerformance {
  /**
   * @param {import('../../ports/IReportRepository')} reportRepository 
   */
  constructor(reportRepository) {
    this.reportRepository = reportRepository;
  }

  /**
   * Executes the use case.
   * @param {string} employeeId
   * @param {string} startDate
   * @param {string} endDate
   * @param {string} role
   * @param {string} [requestingUserId]
   * @returns {Promise<EmployeePerformanceReport>}
   */
  async execute(employeeId, startDate, endDate, role, requestingUserId, tz = '+00:00') {
    const isManagement = role === 'Manager' || role === 'Owner';
    const isSelfEmployee = role === 'Employee' && requestingUserId && requestingUserId === employeeId;
    if (!isManagement && !isSelfEmployee) {
      throw new Error('Unauthorized: Only management can view performance reports.');
    }
    if (!employeeId || !startDate || !endDate) {
      throw new Error('Employee ID, start date, and end date are required.');
    }

    // Rely on the DB to compute the percentages heavily to save memory
    const stats = await this.reportRepository.getEmployeeStats(employeeId, startDate, endDate, tz);

    return new EmployeePerformanceReport({
      employeeId,
      attendancePercentage: stats.attendancePercentage,
      taskCompletionRate: stats.taskCompletionRate
    });
  }
}

module.exports = GetEmployeePerformance;
