import type {
  AssignedTasksResponse,
  ProjectTasksResponse,
  TaskCommentResponse,
  TaskInput,
  TaskResponse,
} from "@/types/task";

export async function getAssignedTasks(): Promise<AssignedTasksResponse> {
  const response = await fetch("/api/dashboard/assigned-tasks", {
    method: "GET",
  });

  const data: AssignedTasksResponse = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Erreur lors de la récupération des tâches.",
    );
  }

  return data;
}

export async function getProjectTasks(
  projectId: string,
): Promise<ProjectTasksResponse> {
  const response = await fetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks`,
    { method: "GET" },
  );

  const data: ProjectTasksResponse = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Erreur lors de la récupération des tâches.",
    );
  }

  return data;
}

export async function createProjectTask(
  projectId: string,
  task: TaskInput,
): Promise<TaskResponse> {
  const response = await fetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(task),
    },
  );
  const data: TaskResponse = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur lors de la création de la tâche.");
  }

  return data;
}

export async function updateProjectTask(
  projectId: string,
  taskId: string,
  task: TaskInput,
): Promise<TaskResponse> {
  const response = await fetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(task),
    },
  );
  const data: TaskResponse = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Erreur lors de la modification de la tâche.",
    );
  }

  return data;
}

export async function createTaskComment(
  projectId: string,
  taskId: string,
  content: string,
): Promise<TaskCommentResponse> {
  const response = await fetch(
    `/api/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/comments`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ content }),
    },
  );
  const data: TaskCommentResponse = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Erreur lors de l’envoi du commentaire.",
    );
  }

  return data;
}
