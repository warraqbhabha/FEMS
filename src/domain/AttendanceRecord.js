/**
 * Domain Entity: AttendanceRecord
 * 
 * Represents an employee's attendance for a specific day.
 * Contains pure business logic.
 */
class AttendanceRecord {
  constructor({
    id = null,
    employeeId,
    markedBy,
    date, // YYYY-MM-DD string
    status,
    location,
    checkInTime = null,
    checkOutTime = null
  }) {
    this.id = id;
    this.employeeId = employeeId;
    this.markedBy = markedBy;
    
    // Business Rule: Reject future dates
    const recordDate = new Date(date);
    const today = new Date();
    // Reset time for accurate date comparison
    today.setHours(0, 0, 0, 0);
    recordDate.setHours(0, 0, 0, 0);

    if (recordDate > today) {
      throw new Error('Cannot create an attendance record for a future date.');
    }
    this.date = date;

    const validStatuses = ['Present', 'Absent', 'Half-day', 'Leave'];
    if (!validStatuses.includes(status)) {
      throw new Error(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
    }
    this.status = status;
    
    this.location = location;
    
    this.checkInTime = checkInTime ? new Date(checkInTime) : null;
    this.checkOutTime = checkOutTime ? new Date(checkOutTime) : null;
  }

  /**
   * Domain method to record check-out time.
   * @param {Date} time The check-out time.
   */
  recordCheckOut(time) {
    if (!this.checkInTime) {
      throw new Error('Cannot check out without a valid check-in time.');
    }
    
    const checkOut = new Date(time);
    if (checkOut < this.checkInTime) {
      throw new Error('Check-out time cannot be earlier than check-in time.');
    }

    this.checkOutTime = checkOut;
  }
}

module.exports = AttendanceRecord;
