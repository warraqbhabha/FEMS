const DailySiteSummary = require('../../domain/value-objects/DailySiteSummary');

/**
 * Use Case: GenerateManagerDashboard
 * 
 * Aggregates data exclusively for a manager's specific location.
 */
class GenerateManagerDashboard {
  /**
   * @param {import('../../ports/IReportRepository')} reportRepository 
   */
  constructor(reportRepository) {
    this.reportRepository = reportRepository;
  }

  /**
   * Executes the use case.
   * @param {string} location The manager's assigned location
   * @param {string} date YYYY-MM-DD
   * @param {string} role 
   * @returns {Promise<DailySiteSummary>}
   */
  async execute(location, date, role, tz = '+00:00') {
    if (role !== 'Manager' && role !== 'Owner') {
      throw new Error('Unauthorized: Insufficient privileges.');
    }
    if (!location) {
      throw new Error('Location parameter is required for the manager dashboard.');
    }

    const { localTodayString } = require('../../lib/tz');
    const targetDate = date || localTodayString(tz);

    const taskStats = await this.reportRepository.getTaskStats(location, targetDate, targetDate, tz);
    const attendanceStats = await this.reportRepository.getAttendanceStats(location, targetDate, targetDate);

    const tStats = taskStats[location] || { completed: 0, pending: 0 };
    const aStats = attendanceStats[location] || { present: 0, absent: 0, total: 0 };

    return new DailySiteSummary({
      date: targetDate,
      location,
      totalEmployeesAssigned: aStats.total,
      presentCount: aStats.present,
      absentCount: aStats.absent,
      tasksCompleted: tStats.completed,
      tasksPending: tStats.pending
    });
  }
}

module.exports = GenerateManagerDashboard;
