"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "./styles/DashboardTasks.module.scss";
import { getAssignedTasks } from "@/services/task";
import type { Task, TaskStatus } from "@/types/task";

const statusLabels: Record<TaskStatus, string> = {
  TODO: "À faire",
  IN_PROGRESS: "En cours",
  DONE: "Terminée",
  CANCELLED: "Annulée",
};

const statusStyles: Record<TaskStatus, string> = {
  TODO: styles.statusTodo,
  IN_PROGRESS: styles.statusInProgress,
  DONE: styles.statusDone,
  CANCELLED: styles.statusCancelled,
};

const formatDueDate = (dueDate: string | null) =>
  dueDate
    ? new Intl.DateTimeFormat("fr-FR", {
        day: "numeric",
        month: "short",
      }).format(new Date(dueDate))
    : "Sans échéance";

function DashboardTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadTasks() {
      try {
        const result = await getAssignedTasks();
        setTasks(result.data.tasks);
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Une erreur est survenue.",
        );
      } finally {
        setLoading(false);
      }
    }

    void loadTasks();
  }, []);

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("fr");
    if (!query) return tasks;

    return tasks.filter((task) =>
      [task.title, task.description, task.project.name]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("fr")
        .includes(query),
    );
  }, [search, tasks]);

  return (
    <section className={styles.tasks} aria-labelledby="assigned-tasks-title">
      <div className={styles.viewSwitcher} aria-label="Affichage des tâches">
        <button type="button" className={styles.viewActive} aria-pressed="true">
          <svg aria-hidden="true" viewBox="0 0 16 16">
            <path d="M2 3h12v2H2zm0 4h12v2H2zm0 4h12v2H2z" />
          </svg>
          Liste
        </button>
        <button
          type="button"
          className={styles.viewDisabled}
          disabled
          title="La vue Kanban sera disponible prochainement."
        >
          <svg aria-hidden="true" viewBox="0 0 16 16">
            <path d="M2 2h5v12H2zm7 0h5v7H9zm0 9h5v3H9z" />
          </svg>
          Kanban
        </button>
      </div>

      <div className={styles.panel}>
        <div className={styles.panelHeader}>
          <div className={styles.heading}>
            <h2 id="assigned-tasks-title">Mes tâches assignées</h2>
            <p>Par ordre de priorité</p>
          </div>

          <label className={styles.search}>
            <span className={styles.visuallyHidden}>Rechercher une tâche</span>
            <input
              type="search"
              placeholder="Rechercher une tâche"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <svg aria-hidden="true" viewBox="0 0 20 20">
              <circle cx="8.5" cy="8.5" r="5.5" />
              <path d="m13 13 4 4" />
            </svg>
          </label>
        </div>

        {loading && (
          <p className={styles.message} role="status">
            Chargement des tâches...
          </p>
        )}
        {!loading && error && (
          <p className={`${styles.message} ${styles.error}`} role="alert">
            {error}
          </p>
        )}
        {!loading && !error && tasks.length === 0 && (
          <p className={styles.message}>Aucune tâche assignée pour le moment.</p>
        )}
        {!loading && !error && tasks.length > 0 && filteredTasks.length === 0 && (
          <p className={styles.message}>
            Aucune tâche ne correspond à votre recherche.
          </p>
        )}

        {!loading && !error && filteredTasks.length > 0 && (
          <div className={styles.taskList}>
            {filteredTasks.map((task) => (
              <article className={styles.taskCard} key={task.id}>
                <div className={styles.taskInfo}>
                  <h3>{task.title}</h3>
                  {task.description && <p>{task.description}</p>}
                  <div className={styles.metadata}>
                    <span className={styles.metaItem}>
                      <svg aria-hidden="true" viewBox="0 0 16 16">
                        <path d="M1.5 4.5h5l1.5 1.5h6.5v7h-13z" />
                        <path d="M1.5 4.5V3h5l1.5 1.5" />
                      </svg>
                      {task.project.name}
                    </span>
                    <span className={styles.metaItem}>
                      <svg aria-hidden="true" viewBox="0 0 16 16">
                        <rect x="2" y="3.5" width="12" height="11" rx="1.5" />
                        <path d="M5 2v3M11 2v3M2 6.5h12" />
                      </svg>
                      {formatDueDate(task.dueDate)}
                    </span>
                    <span className={styles.metaItem}>
                      <svg aria-hidden="true" viewBox="0 0 16 16">
                        <path d="M2 2.5h12v8H8l-3.5 3v-3H2z" />
                      </svg>
                      {task.comments.length}
                    </span>
                  </div>
                </div>

                <div className={styles.taskActions}>
                  <span className={`${styles.status} ${statusStyles[task.status]}`}>
                    {statusLabels[task.status]}
                  </span>
                  <button
                    className={styles.viewTask}
                    type="button"
                    disabled
                    title="Les détails de tâche seront disponibles prochainement."
                  >
                    Voir
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default DashboardTasks;
