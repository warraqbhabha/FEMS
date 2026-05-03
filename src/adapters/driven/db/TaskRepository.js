const ITaskRepository = require('../../../ports/ITaskRepository');
const TaskModel = require('./TaskSchema');
const Task = require('../../../domain/Task');

/**
 * Driven Adapter: TaskRepository
 *
 * Implements the ITaskRepository port using Mongoose.
 * Maps between the Mongoose document and the pure Domain Entity.
 */
class TaskRepository extends ITaskRepository {

  /**
   * Helper method to map a Mongoose document to a Domain Task entity.
   * @param {Object} doc The Mongoose document.
   * @returns {Task} The domain Task entity.
   */
  _toDomain(doc) {
    if (!doc) return null;
    return new Task({
      id: doc._id.toString(),
      title: doc.title,
      description: doc.description,
      assignedTo: doc.assignedTo,
      assignedBy: doc.assignedBy,
      status: doc.status,
      dueDate: doc.dueDate,
      location: doc.location,
      priority: doc.priority,
      category: doc.category
    });
  }

  async save(taskDomainEntity) {
    if (!taskDomainEntity.id) {
      const newTaskDoc = new TaskModel({
        title: taskDomainEntity.title,
        description: taskDomainEntity.description,
        assignedTo: taskDomainEntity.assignedTo,
        assignedBy: taskDomainEntity.assignedBy,
        status: taskDomainEntity.status,
        dueDate: taskDomainEntity.dueDate,
        location: taskDomainEntity.location,
        priority: taskDomainEntity.priority,
        category: taskDomainEntity.category
      });
      const savedDoc = await newTaskDoc.save();
      return this._toDomain(savedDoc);
    }

    const updatedDoc = await TaskModel.findByIdAndUpdate(
      taskDomainEntity.id,
      {
        title: taskDomainEntity.title,
        description: taskDomainEntity.description,
        assignedTo: taskDomainEntity.assignedTo,
        assignedBy: taskDomainEntity.assignedBy,
        status: taskDomainEntity.status,
        dueDate: taskDomainEntity.dueDate,
        location: taskDomainEntity.location,
        priority: taskDomainEntity.priority,
        category: taskDomainEntity.category
      },
      { new: true }
    );

    return this._toDomain(updatedDoc);
  }

  async findById(id) {
    const doc = await TaskModel.findById(id);
    return this._toDomain(doc);
  }

  async findByAssigneeId(employeeId) {
    const docs = await TaskModel.find({ assignedTo: employeeId }).sort({ createdAt: -1 });
    return docs.map(doc => this._toDomain(doc));
  }

  async findByLocation(location) {
    const docs = await TaskModel.find({ location }).sort({ createdAt: -1 });
    return docs.map(doc => this._toDomain(doc));
  }

  async findByFilters({ location, status, category, priority } = {}) {
    const query = {};
    if (location && location !== 'All') {
      query.location = location;
    }
    if (status) query.status = status;
    if (category) query.category = category;
    if (priority) query.priority = priority;

    const docs = await TaskModel.find(query).sort({ createdAt: -1 });
    return docs.map(doc => this._toDomain(doc));
  }

  async update(id, fields) {
    const updatedDoc = await TaskModel.findByIdAndUpdate(id, fields, { new: true });
    return this._toDomain(updatedDoc);
  }

  async deleteById(id) {
    const result = await TaskModel.findByIdAndDelete(id);
    return !!result;
  }
}

module.exports = TaskRepository;
