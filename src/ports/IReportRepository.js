/**
 * Port: IReportRepository
 *
 * Defines the contract for complex aggregate reporting queries.
 */
class IReportRepository {
  /**
   * Retrieves aggregated task statistics.
   * @param {string} [location] Optional location filter.
   * @param {string} startDate YYYY-MM-DD
   * @param {string} endDate YYYY-MM-DD
   * @returns {Promise<Object>} e.g., { location1: { completed: X, pending: Y }, ... }
   */
  async getTaskStats(location, startDate, endDate) {
    throw new Error('Method not implemented: getTaskStats');
  }

  /**
   * Retrieves aggregated attendance statistics.
   * @param {string} [location] Optional location filter.
   * @param {string} startDate YYYY-MM-DD
   * @param {string} endDate YYYY-MM-DD
   * @returns {Promise<Object>} e.g., { location1: { present: X, absent: Y, total: Z }, ... }
   */
  async getAttendanceStats(location, startDate, endDate) {
    throw new Error('Method not implemented: getAttendanceStats');
  }

  /**
   * Retrieves historical performance statistics for a specific employee.
   * @param {string} employeeId
   * @param {string} startDate YYYY-MM-DD
   * @param {string} endDate YYYY-MM-DD
   * @returns {Promise<Object>} e.g., { attendancePercentage, taskCompletionRate }
   */
  async getEmployeeStats(employeeId, startDate, endDate) {
    throw new Error('Method not implemented: getEmployeeStats');
  }

  /**
   * Retrieves historical trends.
   * @param {string} [location] Optional location filter.
   * @param {string} startDate YYYY-MM-DD
   * @param {string} endDate YYYY-MM-DD
   * @returns {Promise<Object>}
   */
  async getHistoricalTrends(location, startDate, endDate) {
    throw new Error('Method not implemented: getHistoricalTrends');
  }

  /**
   * Retrieves the leaderboard ranking for a location and window.
   * @param {{ location?: string, startDate: string, endDate: string, limit?: number }} filter
   * @returns {Promise<Array<{ employeeId: string, name: string, location: string, attendancePercentage: number, taskCompletionRate: number, score: number }>>}
   */
  async getLeaderboard(filter) {
    throw new Error('Method not implemented: getLeaderboard');
  }

  /**
   * Retrieves task counts grouped by category and by priority within the window.
   * @param {{ location?: string, startDate: string, endDate: string }} filter
   * @returns {Promise<{ byCategory: Object, byPriority: Object }>}
   */
  async getTaskBreakdown(filter) {
    throw new Error('Method not implemented: getTaskBreakdown');
  }

  /**
   * Retrieves a recent activity feed for a location.
   * @param {{ location?: string, limit?: number }} filter
   * @returns {Promise<Array<{ type: string, at: string, who: string, detail: string }>>}
   */
  async getRecentActivity(filter) {
    throw new Error('Method not implemented: getRecentActivity');
  }
}

module.exports = IReportRepository;
