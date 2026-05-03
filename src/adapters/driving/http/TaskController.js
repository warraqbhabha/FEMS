const CreateTask = require('../../../application/use-cases/CreateTask');
const UpdateTaskStatus = require('../../../application/use-cases/UpdateTaskStatus');
const GetTasksForEmployee = require('../../../application/use-cases/GetTasksForEmployee');
const GetTasksForSite = require('../../../application/use-cases/GetTasksForSite');
const EditTask = require('../../../application/use-cases/EditTask');
const DeleteTask = require('../../../application/use-cases/DeleteTask');

/**
 * Driving Adapter: TaskController
 * 
 * Express controller that handles incoming HTTP requests for Tasks.
 * Assumes `req.user` is populated by an authentication middleware.
 */
class TaskController {
  constructor(taskRepository) {
    this.taskRepository = taskRepository;
  }

  /**
   * Handles POST /api/tasks
   * Triggered by Manager/Owner
   */
  async createTask(req, res) {
    try {
      const assignerRole = req.user.role;
      const assignerId = req.user.id;
      
      const taskData = {
        ...req.body,
        assignedBy: assignerId
      };

      const useCase = new CreateTask(this.taskRepository);
      const task = await useCase.execute(taskData, assignerRole);
      
      res.status(201).json({
        message: 'Task created successfully',
        task
      });
    } catch (error) {
      res.status(403).json({ error: error.message });
    }
  }

  /**
   * Handles PATCH /api/tasks/:id/status
   * Triggered by Employee
   */
  async updateStatus(req, res) {
    try {
      const taskId = req.params.id;
      const employeeId = req.user.id;
      const { status } = req.body;

      const useCase = new UpdateTaskStatus(this.taskRepository);
      const updatedTask = await useCase.execute(taskId, employeeId, status);
      
      res.status(200).json({
        message: 'Task status updated successfully',
        task: updatedTask
      });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  /**
   * Handles GET /api/tasks/my-tasks
   * Retrieves tasks for the logged-in employee
   */
  async getMyTasks(req, res) {
    try {
      const employeeId = req.user.id;

      const useCase = new GetTasksForEmployee(this.taskRepository);
      const tasks = await useCase.execute(employeeId);

      res.status(200).json({
        tasks
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Handles GET /api/tasks/site
   * Query: ?location=...&status=...&category=...&priority=...
   */
  async getSiteTasks(req, res) {
    try {
      const callerRole = req.user.role;
      const callerLocation = req.user.assignedLocation;
      const filters = {
        location: req.query.location,
        status: req.query.status,
        category: req.query.category,
        priority: req.query.priority
      };

      const useCase = new GetTasksForSite(this.taskRepository);
      const tasks = await useCase.execute(filters, callerRole, callerLocation);

      res.status(200).json({ tasks });
    } catch (error) {
      res.status(403).json({ error: error.message });
    }
  }

  /**
   * Handles PATCH /api/tasks/:id
   * Body: subset of { title, description, dueDate, priority, category, assignedTo }
   */
  async editTask(req, res) {
    try {
      const taskId = req.params.id;
      const callerRole = req.user.role;
      const callerLocation = req.user.assignedLocation;

      const useCase = new EditTask(this.taskRepository);
      const task = await useCase.execute(taskId, req.body, callerRole, callerLocation);

      res.status(200).json({
        message: 'Task updated successfully',
        task
      });
    } catch (error) {
      res.status(403).json({ error: error.message });
    }
  }

  /**
   * Handles DELETE /api/tasks/:id
   */
  async deleteTask(req, res) {
    try {
      const taskId = req.params.id;
      const callerRole = req.user.role;
      const callerLocation = req.user.assignedLocation;

      const useCase = new DeleteTask(this.taskRepository);
      await useCase.execute(taskId, callerRole, callerLocation);

      res.status(200).json({ message: 'Task deleted successfully' });
    } catch (error) {
      res.status(403).json({ error: error.message });
    }
  }
}

module.exports = TaskController;
