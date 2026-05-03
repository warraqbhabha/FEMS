/**
 * Port: IAttendanceRepository
 * 
 * Defines the contract for attendance data persistence.
 */
class IAttendanceRepository {
  /**
   * Saves an AttendanceRecord entity.
   * @param {import('../../domain/AttendanceRecord')} record
   * @returns {Promise<import('../../domain/AttendanceRecord')>}
   */
  async save(record) {
    throw new Error('Method not implemented: save(record)');
  }

  /**
   * Finds a record by employee ID and exact date.
   * @param {string} employeeId 
   * @param {string} date YYYY-MM-DD format
   * @returns {Promise<import('../../domain/AttendanceRecord')|null>}
   */
  async findByEmployeeAndDate(employeeId, date) {
    throw new Error('Method not implemented: findByEmployeeAndDate(employeeId, date)');
  }

  /**
   * Finds all records for a specific location and date.
   * @param {string} location 
   * @param {string} date YYYY-MM-DD format
   * @returns {Promise<import('../../domain/AttendanceRecord')[]>}
   */
  async findByLocationAndDate(location, date) {
    throw new Error('Method not implemented: findByLocationAndDate(location, date)');
  }

  /**
   * Finds attendance history for an employee within a date range.
   * @param {string} employeeId 
   * @param {string} startDate YYYY-MM-DD
   * @param {string} endDate YYYY-MM-DD
   * @returns {Promise<import('../../domain/AttendanceRecord')[]>}
   */
  async findHistoryByEmployee(employeeId, startDate, endDate) {
    throw new Error('Method not implemented: findHistoryByEmployee(employeeId, startDate, endDate)');
  }
}

module.exports = IAttendanceRepository;
