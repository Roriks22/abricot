import type { Task, TaskPriority } from "@/types/task";

const taskPriorityOrder: Record<TaskPriority, number> = {
  URGENT: 4,
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};

/** Trie les tâches par priorité puis par échéance, sans échéance en dernier. */
export function sortTasks(tasks: Task[]) {
  return [...tasks].sort((first, second) => {
    const priorityDifference =
      taskPriorityOrder[second.priority] - taskPriorityOrder[first.priority];

    if (priorityDifference !== 0) return priorityDifference;
    if (!first.dueDate && !second.dueDate) return 0;
    if (!first.dueDate) return 1;
    if (!second.dueDate) return -1;

    return (
      new Date(first.dueDate).getTime() - new Date(second.dueDate).getTime()
    );
  });
}

/** Formate une échéance pour l’affichage dans l’interface française. */
export function formatDueDate(dueDate: string | null) {
  if (!dueDate) return "Sans échéance";

  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
  }).format(new Date(dueDate));
}

/** Génère les initiales d’un utilisateur, avec son email comme solution de repli. */
export function getInitials(name: string | null, email: string) {
  const displayName = name?.trim() || email;

  return displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}
