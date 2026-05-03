const DailySiteSummary = require('../../domain/value-objects/DailySiteSummary');

/**
 * Use Case: GenerateOwnerDashboard
 * 
 * Aggregates data across all locations to provide a high-level overview.
 */
class GenerateOwnerDashboard {
  /**
   * @param {import('../../ports/IReportRepository')} reportRepository 
   */
  constructor(reportRepository) {
    this.reportRepository = reportRepository;
  }

  /**
   * Executes the use case.
   * @param {string} date YYYY-MM-DD
   * @param {string} role 
   * @returns {Promise<DailySiteSummary[]>}
   */
  async execute(date, role, tz = '+00:00') {
    if (role !== 'Owner') {
      throw new Error('Unauthorized: Only Owners can view the global dashboard.');
    }

    const { localTodayString } = require('../../lib/tz');
    const targetDate = date || localTodayString(tz);

    // Fetch aggregate stats without a specific location filter
    const taskStats = await this.reportRepository.getTaskStats(null, targetDate, targetDate, tz);
    const attendanceStats = await this.reportRepository.getAttendanceStats(null, targetDate, targetDate);

    // Merge the stats into DailySiteSummary value objects per location
    const locations = new Set([...Object.keys(taskStats), ...Object.keys(attendanceStats)]);
    
    const summaries = [];
    for (const location of locations) {
      const tStats = taskStats[location] || { completed: 0, pending: 0 };
      const aStats = attendanceStats[location] || { present: 0, absent: 0, total: 0 };

      summaries.push(new DailySiteSummary({
        date: targetDate,
        location,
        totalEmployeesAssigned: aStats.total,
        presentCount: aStats.present,
        absentCount: aStats.absent,
        tasksCompleted: tStats.completed,
        tasksPending: tStats.pending
      }));
    }

    return summaries;
  }
}

module.exports = GenerateOwnerDashboard;
