const express = require('express');
const TaskController = require('./TaskController');
const TaskRepository = require('../../driven/db/TaskRepository');

// Note: In a real app, you would import your auth middleware here
// const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Instantiate the driven adapter
const taskRepository = new TaskRepository();

// Instantiate the controller
const taskController = new TaskController(taskRepository);

// Apply auth middleware to all task routes (assuming it populates req.user)
// router.use(authMiddleware);

// Define the routes
router.post('/', (req, res) => taskController.createTask(req, res));
router.patch('/:id/status', (req, res) => taskController.updateStatus(req, res));
router.get('/my-tasks', (req, res) => taskController.getMyTasks(req, res));
router.get('/site', (req, res) => taskController.getSiteTasks(req, res));
router.patch('/:id', (req, res) => taskController.editTask(req, res));
router.delete('/:id', (req, res) => taskController.deleteTask(req, res));

module.exports = router;
