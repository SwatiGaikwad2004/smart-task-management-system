const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { createTask, getTasks, getTaskById, updateTask, deleteTask } = require('../controllers/taskController');

router.use(auth); // all routes protected

router.post('/', createTask);
router.get('/', getTasks);
router.get('/:id', getTaskById);
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);

module.exports = router;
