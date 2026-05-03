const IReportRepository = require('../../../ports/IReportRepository');
const TaskModel = require('./TaskSchema');
const AttendanceModel = require('./AttendanceSchema');
const UserModel = require('./UserSchema');
const { localDayWindow } = require('../../../lib/tz');

/**
 * Driven Adapter: ReportRepository
 * 
 * Implements IReportRepository utilizing highly efficient
 * MongoDB aggregation pipelines directly on the existing schemas.
 */
class ReportRepository extends IReportRepository {
  
  async getTaskStats(location, startDate, endDate, tz = '+00:00') {
    const { start, end } = localDayWindow(startDate, endDate, tz);
    const matchStage = {
      createdAt: { $gte: start, $lte: end }
    };

    if (location) {
      matchStage.location = location;
    }

    const pipeline = [
      { $match: matchStage },
      {
        $group: {
          _id: '$location',
          completed: { 
            $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } 
          },
          pending: { 
            $sum: { $cond: [{ $ne: ['$status', 'Completed'] }, 1, 0] } 
          }
        }
      }
    ];

    const results = await TaskModel.aggregate(pipeline);
    
    // Transform to standard object: { location: { completed, pending } }
    return results.reduce((acc, curr) => {
      acc[curr._id] = {
        completed: curr.completed,
        pending: curr.pending
      };
      return acc;
    }, {});
  }

  async getAttendanceStats(location, startDate, endDate) {
    const matchStage = {
      date: { $gte: startDate, $lte: endDate }
    };
    
    if (location) {
      matchStage.location = location;
    }

    const pipeline = [
      { $match: matchStage },
      {
        $group: {
          _id: '$location',
          present: { 
            $sum: { $cond: [{ $in: ['$status', ['Present', 'Half-day']] }, 1, 0] } 
          },
          absent: { 
            $sum: { $cond: [{ $in: ['$status', ['Absent', 'Leave']] }, 1, 0] } 
          },
          total: { $sum: 1 }
        }
      }
    ];

    const results = await AttendanceModel.aggregate(pipeline);
    
    return results.reduce((acc, curr) => {
      acc[curr._id] = {
        present: curr.present,
        absent: curr.absent,
        total: curr.total
      };
      return acc;
    }, {});
  }

  async getEmployeeStats(employeeId, startDate, endDate, tz = '+00:00') {
    const { start: taskStart, end: taskEnd } = localDayWindow(startDate, endDate, tz);
    // 1. Attendance aggregation
    const attendancePipeline = [
      {
        $match: {
          employeeId,
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: null,
          totalDays: { $sum: 1 },
          presentDays: { $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] } },
          halfDays: { $sum: { $cond: [{ $eq: ['$status', 'Half-day'] }, 0.5, 0] } } // Half days count as 50%
        }
      },
      {
        $project: {
          attendancePercentage: {
            $multiply: [
              { $divide: [ { $add: ['$presentDays', '$halfDays'] }, '$totalDays' ] },
              100
            ]
          }
        }
      }
    ];

    // 2. Task aggregation
    const taskPipeline = [
      {
        $match: {
          assignedTo: employeeId,
          createdAt: { $gte: taskStart, $lte: taskEnd }
        }
      },
      {
        $group: {
          _id: null,
          totalTasks: { $sum: 1 },
          completedTasks: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } }
        }
      },
      {
        $project: {
          taskCompletionRate: {
            $multiply: [
              { $divide: ['$completedTasks', '$totalTasks'] },
              100
            ]
          }
        }
      }
    ];

    const [attResult] = await AttendanceModel.aggregate(attendancePipeline);
    const [taskResult] = await TaskModel.aggregate(taskPipeline);

    return {
      attendancePercentage: attResult ? Math.round(attResult.attendancePercentage) : 0,
      taskCompletionRate: taskResult ? Math.round(taskResult.taskCompletionRate) : 0
    };
  }

  async getHistoricalTrends(location, startDate, endDate, tz = '+00:00') {
    const matchStageAtt = { date: { $gte: startDate, $lte: endDate } };
    const { start: taskStart, end: taskEnd } = localDayWindow(startDate, endDate, tz);
    const matchStageTask = {
      createdAt: { $gte: taskStart, $lte: taskEnd }
    };

    if (location) {
      matchStageAtt.location = location;
      matchStageTask.location = location;
    }

    const attendancePipeline = [
      { $match: matchStageAtt },
      {
        $group: {
          _id: '$date',
          present: { $sum: { $cond: [{ $in: ['$status', ['Present', 'Half-day']] }, 1, 0] } },
          absent: { $sum: { $cond: [{ $in: ['$status', ['Absent', 'Leave']] }, 1, 0] } }
        }
      },
      { $sort: { _id: 1 } }
    ];

    const taskPipeline = [
      { $match: matchStageTask },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: tz } },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } },
          pending: { $sum: { $cond: [{ $ne: ['$status', 'Completed'] }, 1, 0] } }
        }
      },
      { $sort: { _id: 1 } }
    ];

    const [attendanceTrends, taskTrends] = await Promise.all([
      AttendanceModel.aggregate(attendancePipeline),
      TaskModel.aggregate(taskPipeline)
    ]);

    // Format output
    return {
      attendance: attendanceTrends.map(item => ({ date: item._id, present: item.present, absent: item.absent })),
      tasks: taskTrends.map(item => ({ date: item._id, completed: item.completed, pending: item.pending }))
    };
  }

  async getLeaderboard({ location, startDate, endDate, limit = 10, tz = '+00:00' } = {}) {
    const userMatch = { role: 'Employee' };
    if (location) {
      userMatch.assignedLocation = location;
    }

    const employees = await UserModel.find(userMatch).lean();
    if (employees.length === 0) {
      return [];
    }

    const employeeIds = employees.map(e => e._id.toString());

    // Attendance aggregation per employee within window
    const attendancePipeline = [
      {
        $match: {
          employeeId: { $in: employeeIds },
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: '$employeeId',
          totalDays: { $sum: 1 },
          presentDays: { $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] } },
          halfDays: { $sum: { $cond: [{ $eq: ['$status', 'Half-day'] }, 0.5, 0] } }
        }
      },
      {
        $project: {
          attendancePercentage: {
            $cond: [
              { $gt: ['$totalDays', 0] },
              {
                $multiply: [
                  { $divide: [{ $add: ['$presentDays', '$halfDays'] }, '$totalDays'] },
                  100
                ]
              },
              0
            ]
          }
        }
      }
    ];

    // Task completion aggregation per employee within window
    const { start: taskStart, end: taskEnd } = localDayWindow(startDate, endDate, tz);
    const taskPipeline = [
      {
        $match: {
          assignedTo: { $in: employeeIds },
          createdAt: { $gte: taskStart, $lte: taskEnd }
        }
      },
      {
        $group: {
          _id: '$assignedTo',
          totalTasks: { $sum: 1 },
          completedTasks: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } }
        }
      },
      {
        $project: {
          taskCompletionRate: {
            $cond: [
              { $gt: ['$totalTasks', 0] },
              { $multiply: [{ $divide: ['$completedTasks', '$totalTasks'] }, 100] },
              0
            ]
          }
        }
      }
    ];

    const [attendanceResults, taskResults] = await Promise.all([
      AttendanceModel.aggregate(attendancePipeline),
      TaskModel.aggregate(taskPipeline)
    ]);

    const attendanceMap = attendanceResults.reduce((acc, curr) => {
      acc[curr._id] = curr.attendancePercentage;
      return acc;
    }, {});

    const taskMap = taskResults.reduce((acc, curr) => {
      acc[curr._id] = curr.taskCompletionRate;
      return acc;
    }, {});

    const ranked = employees.map(emp => {
      const id = emp._id.toString();
      const attendancePercentage = Math.round(attendanceMap[id] || 0);
      const taskCompletionRate = Math.round(taskMap[id] || 0);
      const score = Math.round(attendancePercentage * 0.5 + taskCompletionRate * 0.5);
      return {
        employeeId: id,
        name: emp.name,
        location: emp.assignedLocation,
        attendancePercentage,
        taskCompletionRate,
        score
      };
    });

    ranked.sort((a, b) => b.score - a.score);
    return ranked.slice(0, limit);
  }

  async getTaskBreakdown({ location, startDate, endDate, tz = '+00:00' } = {}) {
    const { start, end } = localDayWindow(startDate, endDate, tz);
    const matchStage = {
      createdAt: { $gte: start, $lte: end }
    };
    if (location) {
      matchStage.location = location;
    }

    const categoryPipeline = [
      { $match: matchStage },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      }
    ];

    const priorityPipeline = [
      { $match: matchStage },
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 }
        }
      }
    ];

    const [categoryResults, priorityResults] = await Promise.all([
      TaskModel.aggregate(categoryPipeline),
      TaskModel.aggregate(priorityPipeline)
    ]);

    const byCategory = categoryResults.reduce((acc, curr) => {
      acc[curr._id || 'General'] = curr.count;
      return acc;
    }, {});

    const byPriority = priorityResults.reduce((acc, curr) => {
      acc[curr._id || 'Medium'] = curr.count;
      return acc;
    }, {});

    return { byCategory, byPriority };
  }

  async getRecentActivity({ location, limit = 20 } = {}) {
    const attendanceMatch = { checkInTime: { $ne: null } };
    const taskMatch = {};
    const taskCompletedMatch = { status: 'Completed' };

    if (location) {
      attendanceMatch.location = location;
      taskMatch.location = location;
      taskCompletedMatch.location = location;
    }

    // Resolve user names for the records we fetch by joining via $lookup
    const attendancePipeline = [
      { $match: attendanceMatch },
      { $sort: { checkInTime: -1 } },
      { $limit: limit },
      {
        $addFields: {
          employeeObjId: { $toObjectId: '$employeeId' }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'employeeObjId',
          foreignField: '_id',
          as: 'employee'
        }
      },
      { $unwind: { path: '$employee', preserveNullAndEmptyArrays: true } }
    ];

    const taskCreatedPipeline = [
      { $match: taskMatch },
      { $sort: { createdAt: -1 } },
      { $limit: limit },
      {
        $addFields: {
          assignerObjId: { $toObjectId: '$assignedBy' }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'assignerObjId',
          foreignField: '_id',
          as: 'assigner'
        }
      },
      { $unwind: { path: '$assigner', preserveNullAndEmptyArrays: true } }
    ];

    const taskCompletedPipeline = [
      { $match: taskCompletedMatch },
      { $sort: { updatedAt: -1 } },
      { $limit: limit },
      {
        $addFields: {
          assigneeObjId: { $toObjectId: '$assignedTo' }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'assigneeObjId',
          foreignField: '_id',
          as: 'assignee'
        }
      },
      { $unwind: { path: '$assignee', preserveNullAndEmptyArrays: true } }
    ];

    const [attendanceDocs, taskCreatedDocs, taskCompletedDocs] = await Promise.all([
      AttendanceModel.aggregate(attendancePipeline),
      TaskModel.aggregate(taskCreatedPipeline),
      TaskModel.aggregate(taskCompletedPipeline)
    ]);

    const items = [];

    for (const doc of attendanceDocs) {
      items.push({
        type: 'attendance',
        at: doc.checkInTime ? new Date(doc.checkInTime).toISOString() : null,
        who: doc.employee ? doc.employee.name : 'Unknown',
        detail: `Checked in at ${doc.location}`
      });
    }

    for (const doc of taskCreatedDocs) {
      items.push({
        type: 'task_created',
        at: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
        who: doc.assigner ? doc.assigner.name : 'Unknown',
        detail: `Created task "${doc.title}"`
      });
    }

    for (const doc of taskCompletedDocs) {
      items.push({
        type: 'task_completed',
        at: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : null,
        who: doc.assignee ? doc.assignee.name : 'Unknown',
        detail: `Completed task "${doc.title}"`
      });
    }

    items.sort((a, b) => {
      const aTime = a.at ? new Date(a.at).getTime() : 0;
      const bTime = b.at ? new Date(b.at).getTime() : 0;
      return bTime - aTime;
    });

    return items.slice(0, limit);
  }
}

module.exports = ReportRepository;
