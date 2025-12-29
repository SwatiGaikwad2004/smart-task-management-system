const Task = require('../models/Task');

// Create Task
const createTask = async (req, res) => {
  try {
    const { title, description, priority, status } = req.body;

    // Duplicate title per user
    const existing = await Task.findOne({ title, userId: req.user._id, isDeleted: false });
    if (existing) return res.status(400).json({ message: "Task title already exists" });

    // Auto status
    let finalStatus = status;
    if (priority === "High") finalStatus = "In Progress";

    const task = await Task.create({
      title,
      description,
      priority,
      status: finalStatus,
      userId: req.user._id
    });

    res.status(201).json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

// Get Tasks (with filter & search)
const getTasks = async (req, res) => {
  try {
    let query = { userId: req.user._id, isDeleted: false };

    // Filter by status
    if (req.query.status) query.status = req.query.status;

    // Search by title using regex (case-insensitive)
    if (req.query.search) {
      query.title = { $regex: req.query.search, $options: 'i' };
    }

    // Sorting: High → Medium → Low, latest first
    const priorityOrder = { High: 3, Medium: 2, Low: 1 };
    const tasks = await Task.find(query).sort({ createdAt: -1 });
    tasks.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);

    res.json(tasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

// Get Task by ID
const getTaskById = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user._id, isDeleted: false });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
};

// Update Task
const updateTask = async (req, res) => {
  try {
    const { title, description, priority, status } = req.body;

    const task = await Task.findOne({ _id: req.params.id, userId: req.user._id, isDeleted: false });
    if (!task) return res.status(404).json({ message: "Task not found" });

    // Prevent Completed → Pending
    if (task.status === "Completed" && status === "Pending") {
      return res.status(400).json({ message: "Cannot move Completed → Pending" });
    }

    // Duplicate title check
    if (title !== task.title) {
      const existing = await Task.findOne({ title, userId: req.user._id, isDeleted: false });
      if (existing) return res.status(400).json({ message: "Task title already exists" });
    }

    task.title = title;
    task.description = description;
    task.priority = priority;
    task.status = status;

    await task.save();
    res.json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

// Soft Delete Task
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user._id, isDeleted: false });
    if (!task) return res.status(404).json({ message: "Task not found" });

    task.isDeleted = true;
    await task.save();
    res.json({ message: "Task deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

module.exports = { createTask, getTasks, getTaskById, updateTask, deleteTask };
