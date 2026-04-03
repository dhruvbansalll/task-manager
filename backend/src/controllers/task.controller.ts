import {
  createTaskSchema,
  updateTaskSchema,
  taskQuerySchema,
} from "../validators/task.validator";
import * as taskService from "../services/task.service";
import { catchAsync } from "../utils/catchAsync";

export const getTasks = catchAsync(async (req, res) => {
  const query = taskQuerySchema.parse(req.query);
  const result = await taskService.getTasks(req.user!.userId, query);
  res.json(result);
});

export const getTask = catchAsync(async (req, res) => {
  const task = await taskService.getTaskById(req.user!.userId, req.params.id);
  res.json(task);
});

export const createTask = catchAsync(async (req, res) => {
  const input = createTaskSchema.parse(req.body);
  const task = await taskService.createTask(req.user!.userId, input);
  res.status(201).json(task);
});

export const updateTask = catchAsync(async (req, res) => {
  const input = updateTaskSchema.parse(req.body);
  const task = await taskService.updateTask(req.user!.userId, req.params.id, input);
  res.json(task);
});

export const deleteTask = catchAsync(async (req, res) => {
  await taskService.deleteTask(req.user!.userId, req.params.id);
  res.json({ message: "Task deleted" });
});

export const toggleTask = catchAsync(async (req, res) => {
  const task = await taskService.toggleTask(req.user!.userId, req.params.id);
  res.json(task);
});
