/**
 * Use Case: GetMyAttendanceHistory
 *
 * Retrieves the caller's recent N days of attendance.
 */
class GetMyAttendanceHistory {
  /**
   * @param {import('../../ports/IAttendanceRepository')} attendanceRepository
   */
  constructor(attendanceRepository) {
    this.attendanceRepository = attendanceRepository;
  }

  /**
   * Executes the use case.
   * @param {string} callerId
   * @param {number} days
   * @returns {Promise<import('../../domain/AttendanceRecord')[]>}
   */
  async execute(callerId, days = 30) {
    if (!callerId) {
      throw new Error('Caller ID is required.');
    }

    const today = new Date();
    const startDateObj = new Date();
    startDateObj.setDate(today.getDate() - days);

    const startDate = startDateObj.toISOString().split('T')[0];
    const endDate = today.toISOString().split('T')[0];

    return await this.attendanceRepository.findHistoryByEmployee(callerId, startDate, endDate);
  }
}

module.exports = GetMyAttendanceHistory;
