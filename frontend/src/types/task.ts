export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE" | "CANCELLED";

export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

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
  description: string | null;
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

export interface TaskInput {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  assigneeIds: string[];
}

export interface AiTaskSuggestion {
  title: string;
  description: string;
}

export interface AiTaskSuggestionsResponse {
  success: boolean;
  message: string;
  data: { tasks: AiTaskSuggestion[] };
}

export interface TaskResponse {
  success: boolean;
  message: string;
  data: { task: Task };
}

export interface TaskCommentResponse {
  success: boolean;
  message: string;
  data: { comment: TaskComment };
}

export interface AssignedTasksResponse {
  success: boolean;
  message: string;
  data: { tasks: Task[] };
}

export interface ProjectTasksResponse {
  success: boolean;
  message: string;
  data: {
    tasks: Task[];
  };
}

export interface DashboardProject {
  id: string;
  name: string;
  description: string | null;
  owner: TaskUser;
  tasks: Task[];
}

export interface ProjectsWithTasksResponse {
  success: boolean;
  message: string;
  data: {
    projects: DashboardProject[];
  };
}
