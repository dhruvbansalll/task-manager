import { Router } from "express";
import { authenticate } from "../middleware/auth";
import * as taskController from "../controllers/task.controller";

const router = Router();

router.use(authenticate);

router.get("/", taskController.getTasks);
router.post("/", taskController.createTask);
router.get("/:id", taskController.getTask);
router.patch("/:id", taskController.updateTask);
router.delete("/:id", taskController.deleteTask);
router.patch("/:id/toggle", taskController.toggleTask);

export default router;
