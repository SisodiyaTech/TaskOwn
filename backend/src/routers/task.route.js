import express from "express";

import {
  createTask,
  getTodayTasks,
  updateTask,
  deleteTask,
  completeTask,
  archiveTask,
  restoreTask,
  softDeleteTask,
  permanentDeleteTask,
  getDashboard,
  getMasterTasks,
} from "../controllers/task.controller.js";

import verifyJWT from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(verifyJWT);

router.get("/", getMasterTasks);

router.post("/", createTask);

router.get("/today", getTodayTasks);

router.put("/:id", updateTask);

router.delete("/:id", deleteTask);

router.patch("/complete/:id", completeTask);

router.patch("/archive/:id", archiveTask);

router.patch("/restore/:id", restoreTask);

router.patch("/soft-delete/:id", softDeleteTask);

router.delete("/permanent/:id", permanentDeleteTask);

router.get("/dashboard", getDashboard);

export default router;
