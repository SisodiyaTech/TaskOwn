import Task from "../models/task.model.js";
import TaskInstance from "../models/taskInstance.model.js";
import asyncHandler from "../utils/asyncHandler.js";
import {
  generateTodayDailyTasks,
  generateTodaySpecialTasks,
} from "../service/task.service.js";

// Create Task
export const createTask = asyncHandler(async (req, res) => {
  const { title, description, type, specialDate } = req.body;

  if (!title || !type) {
    const error = new Error("Title and type are required");
    error.statusCode = 400;
    throw error;
  }

  const task = await Task.create({
    title,
    description,
    type,
    specialDate,
    user: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: "Task created successfully",
    task,
  });
});

// Update Master Task

export const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({
    _id: req.params.id,

    user: req.user._id,
  });

  if (!task) {
    const error = new Error("Task not found");

    error.statusCode = 404;

    throw error;
  }

  Object.assign(task, req.body);

  await task.save();

  res.status(200).json({
    success: true,

    message: "Task updated",

    task,
  });
});

// Delete Master Task

export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({
    _id: req.params.id,

    user: req.user._id,
  });

  if (!task) {
    const error = new Error("Task not found");

    error.statusCode = 404;

    throw error;
  }

  await TaskInstance.deleteMany({
    task: task._id,
  });

  await task.deleteOne();

  res.status(200).json({
    success: true,

    message: "Task deleted",
  });
});

// Complete Today's Task

export const completeTask = asyncHandler(async (req, res) => {
  const instance = await TaskInstance.findOne({
    _id: req.params.id,

    user: req.user._id,
  });

  if (!instance) {
    const error = new Error("Task not found");

    error.statusCode = 404;

    throw error;
  }

  if (instance.status === "completed") {
    const error = new Error("Task already completed");

    error.statusCode = 400;

    throw error;
  }

  instance.status = "completed";

  instance.completedAt = new Date();

  await instance.save();

  res.status(200).json({
    success: true,

    message: "Task completed",
  });
});

export const getTodayTasks = asyncHandler(async (req, res) => {
  await generateTodayDailyTasks(req.user._id);
  await generateTodaySpecialTasks(req.user._id);

  const tasks = await TaskInstance.find({
    user: req.user._id,

    status: "pending",
  })
    .populate("task")
    .sort({
      taskDate: 1,
    });

  res.status(200).json({
    success: true,

    count: tasks.length,

    tasks,
  });
});

export const archiveTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({
    _id: req.params.id,

    user: req.user._id,
  });

  if (!task) {
    const error = new Error("Task not found");
    error.statusCode = 404;
    throw error;
  }

  task.isArchived = true;

  await task.save();

  res.json({
    success: true,

    message: "Task archived",
  });
});

export const restoreTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({
    _id: req.params.id,

    user: req.user._id,
  });

  if (!task) {
    const error = new Error("Task not found");
    error.statusCode = 404;
    throw error;
  }

  task.isArchived = false;

  await task.save();

  res.json({
    success: true,

    message: "Task restored",
  });
});

export const softDeleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({
    _id: req.params.id,

    user: req.user._id,
  });

  if (!task) {
    const error = new Error("Task not found");
    error.statusCode = 404;
    throw error;
  }

  task.deletedAt = new Date();

  task.isActive = false;

  await task.save();

  res.json({
    success: true,

    message: "Task deleted",
  });
});

export const permanentDeleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({
    _id: req.params.id,

    user: req.user._id,
  });

  if (!task) {
    const error = new Error("Task not found");
    error.statusCode = 404;
    throw error;
  }

  await TaskInstance.deleteMany({
    task: task._id,
  });

  await task.deleteOne();

  res.json({
    success: true,

    message: "Task permanently deleted",
  });
});

export const getDashboard = asyncHandler(async (req, res) => {
  const pending = await TaskInstance.countDocuments({
    user: req.user._id,

    status: "pending",
  });

  const completed = await TaskInstance.countDocuments({
    user: req.user._id,

    status: "completed",
  });

  const total = pending + completed;

  res.json({
    success: true,

    data: {
      total,
      pending,
      completed,
    },
  });
});

export const getMasterTasks = asyncHandler(async (req, res) => {
  const tasks = await Task.find({
    user: req.user._id,
    deletedAt: null
  }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    tasks
  });
});
