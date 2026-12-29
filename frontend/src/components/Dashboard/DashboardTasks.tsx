"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import style from "./styles/DashboardTasks.module.scss";
import { getAssignedTasks } from "@/services/task";
import type { Task, TaskStatus } from "@/types/task";

const statusLabels: Record<TaskStatus, string> = {
  TODO: "À faire",
  IN_PROGRESS: "En cours",
  DONE: "Terminée",
  CANCELLED: "Annulée",
};

const statusStyles: Record<TaskStatus, string> = {
  TODO: style.statusTodo,
  IN_PROGRESS: style.statusInProgress,
  DONE: style.statusDone,
  CANCELLED: style.statusCancelled,
};

type KanbanColumn = {
  status: Exclude<TaskStatus, "CANCELLED">;
  title: string;
};

const kanbanColumns: KanbanColumn[] = [
  { status: "TODO", title: "À faire" },
  { status: "IN_PROGRESS", title: "En cours" },
  { status: "DONE", title: "Terminées" },
];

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
  const [view, setView] = useState<"list" | "kanban" | "projects">("list");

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

  const monthTasks = useMemo(() => {
    const today = new Date();
    return filteredTasks.filter((task) => {
      if (!task.dueDate) return false;
      const dueDate = new Date(task.dueDate);
      return (
        dueDate.getFullYear() === today.getFullYear() &&
        dueDate.getMonth() === today.getMonth()
      );
    });
  }, [filteredTasks]);

  const kanbanColumnsWithTasks = kanbanColumns.map((column) => ({
    ...column,
    tasks: monthTasks.filter((task) => task.status === column.status),
  }));

  return (
    <section className={style.tasks} aria-labelledby="assigned-tasks-title">
      <div className={style.viewSwitcher} aria-label="Affichage des tâches">
        <button
          type="button"
          className={view === "list" ? style.viewActive : undefined}
          aria-pressed={view === "list"}
          onClick={() => setView("list")}
        >
          <svg aria-hidden="true" viewBox="0 0 16 16">
            <path d="M2 3h12v2H2zm0 4h12v2H2zm0 4h12v2H2z" />
          </svg>
          Liste
        </button>
        <button
          type="button"
          className={view === "kanban" ? style.viewActive : undefined}
          aria-pressed={view === "kanban"}
          onClick={() => setView("kanban")}
        >
          <svg aria-hidden="true" viewBox="0 0 16 16">
            <path d="M2 2h5v12H2zm7 0h5v7H9zm0 9h5v3H9z" />
          </svg>
          Kanban
        </button>
      </div>

      <div
        className={`${style.panel} ${view !== "list" ? style.kanbanPanel : ""}`}
      >
        {view === "list" && (
          <div className={style.panelHeader}>
            <div className={style.heading}>
              <h2 id="assigned-tasks-title">Mes tâches assignées</h2>
              <p>Par ordre de priorité</p>
            </div>

            <label className={style.search}>
              <span className={style.visuallyHidden}>Rechercher une tâche</span>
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
        )}

        {loading && (
          <p className={style.message} role="status">
            Chargement des tâches...
          </p>
        )}
        {!loading && error && (
          <p className={`${style.message} ${style.error}`} role="alert">
            {error}
          </p>
        )}
        {!loading && !error && tasks.length === 0 && (
          <p className={style.message}>Aucune tâche assignée pour le moment.</p>
        )}
        {!loading &&
          !error &&
          tasks.length > 0 &&
          filteredTasks.length === 0 && (
            <p className={style.message}>
              Aucune tâche ne correspond à votre recherche.
            </p>
          )}

        {!loading && !error && filteredTasks.length > 0 && view === "list" && (
          <div className={style.taskList}>
            {filteredTasks.map((task) => (
              <article className={style.taskCard} key={task.id}>
                <div className={style.taskInfo}>
                  <h3>{task.title}</h3>
                  {task.description && <p>{task.description}</p>}
                  <div className={style.metadata}>
                    <span className={style.metaItem}>
                      <svg aria-hidden="true" viewBox="0 0 16 16">
                        <path d="M1.5 4.5h5l1.5 1.5h6.5v7h-13z" />
                        <path d="M1.5 4.5V3h5l1.5 1.5" />
                      </svg>
                      {task.project.name}
                    </span>
                    <span className={style.metaItem}>
                      <svg aria-hidden="true" viewBox="0 0 16 16">
                        <rect x="2" y="3.5" width="12" height="11" rx="1.5" />
                        <path d="M5 2v3M11 2v3M2 6.5h12" />
                      </svg>
                      {formatDueDate(task.dueDate)}
                    </span>
                    <span className={style.metaItem}>
                      <svg aria-hidden="true" viewBox="0 0 16 16">
                        <path d="M2 2.5h12v8H8l-3.5 3v-3H2z" />
                      </svg>
                      {task.comments.length}
                    </span>
                  </div>
                </div>

                <div className={style.taskActions}>
                  <span
                    className={`${style.status} ${statusStyles[task.status]}`}
                  >
                    {statusLabels[task.status]}
                  </span>
                  <Link
                    className={style.viewTask}
                    href={`/projects/${encodeURIComponent(task.projectId)}#task-${encodeURIComponent(task.id)}`}
                    aria-label={`Voir la tâche ${task.title} dans le projet ${task.project.name}`}
                  >
                    Voir
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
        {!loading && !error && monthTasks.length > 0 && view === "kanban" && (
          <div className={style.kanbanBoard}>
            {kanbanColumnsWithTasks.map((column) => (
              <section
                className={style.kanbanColumn}
                key={column.status}
                aria-label={column.title}
              >
                <header className={style.kanbanColumnHeader}>
                  <h3>{column.title}</h3>
                  <span>{column.tasks.length}</span>
                </header>
                <div className={style.kanbanColumnTasks}>
                  {column.tasks.map((task) => (
                    <article
                      className={`${style.taskCard} ${style.kanbanTaskCard}`}
                      key={task.id}
                    >
                      <div className={style.kanbanTaskHeading}>
                        <div className={style.taskInfo}>
                          <h3>{task.title}</h3>
                        </div>
                        <span
                          className={`${style.status} ${statusStyles[task.status]}`}
                        >
                          {statusLabels[task.status]}
                        </span>
                      </div>

                      {task.description && (
                        <p className={style.kanbanTaskDescription}>
                          {task.description}
                        </p>
                      )}

                      <div className={style.metadata}>
                        <span className={style.metaItem}>
                          <svg aria-hidden="true" viewBox="0 0 16 16">
                            <path d="M1.5 4.5h5l1.5 1.5h6.5v7h-13z" />
                            <path d="M1.5 4.5V3h5l1.5 1.5" />
                          </svg>
                          {task.project.name}
                        </span>
                        <span className={style.metaItem}>
                          <svg aria-hidden="true" viewBox="0 0 16 16">
                            <rect
                              x="2"
                              y="3.5"
                              width="12"
                              height="11"
                              rx="1.5"
                            />
                            <path d="M5 2v3M11 2v3M2 6.5h12" />
                          </svg>
                          {formatDueDate(task.dueDate)}
                        </span>
                        <span className={style.metaItem}>
                          <svg aria-hidden="true" viewBox="0 0 16 16">
                            <path d="M2 2.5h12v8H8l-3.5 3v-3H2z" />
                          </svg>
                          {task.comments.length}
                        </span>
                      </div>

                      <Link
                        className={`${style.viewTask} ${style.kanbanViewTask}`}
                        href={`/projects/${encodeURIComponent(task.projectId)}#task-${encodeURIComponent(task.id)}`}
                        aria-label={`Voir la tâche ${task.title} dans le projet ${task.project.name}`}
                      >
                        Voir
                      </Link>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
        {!loading && !error && monthTasks.length === 0 && view === "kanban" && (
          <p className={style.message}>
            Aucune tâche assignée avec une échéance ce mois-ci.
          </p>
        )}
      </div>
    </section>
  );
}

export default DashboardTasks;
