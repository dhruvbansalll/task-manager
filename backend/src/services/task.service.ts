import prisma from "../utils/prisma";
import { NotFoundError } from "../utils/errors";
import { CreateTaskInput, UpdateTaskInput, TaskQueryInput } from "../validators/task.validator";

async function findUserTask(userId: string, taskId: string) {
  const task = await prisma.task.findFirst({
    where: { id: taskId, userId },
  });
  if (!task) throw new NotFoundError("Task not found");
  return task;
}

export async function getTasks(userId: string, query: TaskQueryInput) {
  const { page, limit, status, search } = query;
  const skip = (page - 1) * limit;

  // prisma's typed where clause doesn't play nice with dynamic filters, so we build it manually
  const where: Record<string, unknown> = { userId };

  if (status) {
    where.status = status;
  }

  if (search) {
    where.title = { contains: search };
  }

  const [tasks, total] = await Promise.all([
    prisma.task.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.task.count({ where }),
  ]);

  return {
    tasks,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getTaskById(userId: string, taskId: string) {
  return findUserTask(userId, taskId);
}

export async function createTask(userId: string, input: CreateTaskInput) {
  return prisma.task.create({
    data: {
      title: input.title,
      description: input.description,
      status: input.status || "pending",
      userId,
    },
  });
}

export async function updateTask(userId: string, taskId: string, input: UpdateTaskInput) {
  await findUserTask(userId, taskId);

  return prisma.task.update({
    where: { id: taskId },
    data: input,
  });
}

export async function deleteTask(userId: string, taskId: string) {
  await findUserTask(userId, taskId);
  await prisma.task.delete({ where: { id: taskId } });
}

export async function toggleTask(userId: string, taskId: string) {
  const task = await findUserTask(userId, taskId);
  const newStatus = task.status === "completed" ? "pending" : "completed";

  return prisma.task.update({
    where: { id: taskId },
    data: { status: newStatus },
  });
}
