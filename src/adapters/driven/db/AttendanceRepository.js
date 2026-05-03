const IAttendanceRepository = require('../../../ports/IAttendanceRepository');
const AttendanceModel = require('./AttendanceSchema');
const AttendanceRecord = require('../../../domain/AttendanceRecord');

/**
 * Driven Adapter: AttendanceRepository
 */
class AttendanceRepository extends IAttendanceRepository {
  
  _toDomain(doc) {
    if (!doc) return null;
    return new AttendanceRecord({
      id: doc._id.toString(),
      employeeId: doc.employeeId,
      markedBy: doc.markedBy,
      date: doc.date,
      status: doc.status,
      location: doc.location,
      checkInTime: doc.checkInTime,
      checkOutTime: doc.checkOutTime
    });
  }

  async save(attendanceDomainEntity) {
    if (!attendanceDomainEntity.id) {
      const newDoc = new AttendanceModel({
        employeeId: attendanceDomainEntity.employeeId,
        markedBy: attendanceDomainEntity.markedBy,
        date: attendanceDomainEntity.date,
        status: attendanceDomainEntity.status,
        location: attendanceDomainEntity.location,
        checkInTime: attendanceDomainEntity.checkInTime,
        checkOutTime: attendanceDomainEntity.checkOutTime
      });
      const savedDoc = await newDoc.save();
      return this._toDomain(savedDoc);
    }

    const updatedDoc = await AttendanceModel.findByIdAndUpdate(
      attendanceDomainEntity.id,
      {
        checkOutTime: attendanceDomainEntity.checkOutTime,
        status: attendanceDomainEntity.status
      },
      { new: true }
    );
    
    return this._toDomain(updatedDoc);
  }

  async findByEmployeeAndDate(employeeId, date) {
    const doc = await AttendanceModel.findOne({ employeeId, date });
    return this._toDomain(doc);
  }

  async findByLocationAndDate(location, date) {
    const docs = await AttendanceModel.find({ location, date }).sort({ employeeId: 1 });
    return docs.map(doc => this._toDomain(doc));
  }

  async findHistoryByEmployee(employeeId, startDate, endDate) {
    const docs = await AttendanceModel.find({
      employeeId,
      date: { $gte: startDate, $lte: endDate }
    }).sort({ date: -1 });
    return docs.map(doc => this._toDomain(doc));
  }
}

module.exports = AttendanceRepository;
