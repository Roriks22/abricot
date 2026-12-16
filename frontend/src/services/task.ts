import type { AssignedTasksResponse } from "@/types/task";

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
