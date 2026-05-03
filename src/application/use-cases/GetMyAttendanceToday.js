/**
 * Use Case: GetMyAttendanceToday
 *
 * Retrieves the caller's own attendance record for today (or null).
 */
class GetMyAttendanceToday {
  /**
   * @param {import('../../ports/IAttendanceRepository')} attendanceRepository
   */
  constructor(attendanceRepository) {
    this.attendanceRepository = attendanceRepository;
  }

  /**
   * Executes the use case.
   * @param {string} callerId
   * @returns {Promise<import('../../domain/AttendanceRecord')|null>}
   */
  async execute(callerId) {
    if (!callerId) {
      throw new Error('Caller ID is required.');
    }

    const today = new Date().toISOString().split('T')[0];
    return await this.attendanceRepository.findByEmployeeAndDate(callerId, today);
  }
}

module.exports = GetMyAttendanceToday;
