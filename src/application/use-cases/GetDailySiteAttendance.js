/**
 * Use Case: GetDailySiteAttendance
 * 
 * Retrieves all attendance records for a specific site on a specific date.
 */
class GetDailySiteAttendance {
  /**
   * @param {import('../../ports/IAttendanceRepository')} attendanceRepository 
   */
  constructor(attendanceRepository) {
    this.attendanceRepository = attendanceRepository;
  }

  /**
   * Executes the use case.
   * @param {string} location 
   * @param {string} date YYYY-MM-DD format
   * @param {string} requesterRole
   * @returns {Promise<import('../../domain/AttendanceRecord')[]>}
   */
  async execute(location, date, requesterRole) {
    if (requesterRole !== 'Manager' && requesterRole !== 'Owner') {
      throw new Error('Only Managers or Owners can view site attendance.');
    }

    if (!location || !date) {
      throw new Error('Location and date are required to fetch attendance.');
    }

    return await this.attendanceRepository.findByLocationAndDate(location, date);
  }
}

module.exports = GetDailySiteAttendance;
