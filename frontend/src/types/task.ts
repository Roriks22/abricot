export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";

export type TaskPriority = "LOW" | "MEDIUM" | "HIGH";

export interface TaskUser {
  id: string;
  email: string;
  name: string | null;
}

export interface TaskProject {
  id: string;
  name: string;
}

export interface TaskAssignee {
  id: string;
  taskId: string;
  userId: string;
  assignedAt: string;
  user: TaskUser;
}

export interface TaskComment {
  id: string;
  content: string;
  taskId: string;
  authorId: string;
  author: TaskUser;
  createdAt: string;
  updatedAt: string;
}
export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  projectId: string;
  creatorId: string;
  creator: TaskUser;
  project: TaskProject;
  assignees: TaskAssignee[];
  comments: TaskComment[];
}

export interface AssignedTasksResponse {
  success: boolean;
  message: string;
  data: { tasks: Task[] };
}
