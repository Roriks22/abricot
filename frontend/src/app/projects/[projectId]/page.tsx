"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getProject, updateProject } from "@/services/project";
import type { Project } from "@/types/project";
import DashboardNavigation from "@/components/Dashboard/DashboardNavigation";
import style from "./ProjectDetails.module.scss";
import {
  createProjectTask,
  getProjectTasks,
  updateProjectTask,
} from "@/services/task";
import type { Task, TaskInput, TaskStatus } from "@/types/task";
import ProjectTaskCalendar from "./ProjectTaskCalendar";
import ProjectFormModal from "@/components/Projects/ProjectFormModal";
import TaskFormModal from "@/components/Projects/TaskFormModal";
import Image from "next/image";
import listViewIcon from "@/assets/images/group.png";
import calendarViewIcon from "@/assets/images/union.png";
import calendar from "@/assets/images/calendar.png";
import { getCurrentUser } from "@/services/user";
import type { User } from "@/types/auth";
import type { TaskComment } from "@/types/task";
import TaskComments from "./TaskComments";

function getInitials(name: string | null, email: string) {
  const displayName = name?.trim() || email;

  return displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

const taskStatusLabels: Record<TaskStatus, string> = {
  TODO: "À faire",
  IN_PROGRESS: "En cours",
  DONE: "Terminée",
  CANCELLED: "Annulée",
};

const taskStatusStyles: Record<TaskStatus, string> = {
  TODO: style.taskStatusTodo,
  IN_PROGRESS: style.taskStatusInProgress,
  DONE: style.taskStatusDone,
  CANCELLED: style.taskStatusCancelled,
};

const taskPriorityOrder = {
  URGENT: 4,
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
} as const;

function sortTasks(tasks: Task[]) {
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

function formatDueDate(dueDate: string | null) {
  if (!dueDate) return "Sans échéance";

  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
  }).format(new Date(dueDate));
}

function ProjectDetailsPage() {
  const params = useParams<{ projectId: string }>();
  const projectId = params?.projectId;
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [tasksError, setTasksError] = useState("");
  const [taskSearch, setTaskSearch] = useState("");
  const [taskStatusFilter, setTaskStatusFilter] = useState<TaskStatus | "ALL">(
    "ALL",
  );
  const [taskView, setTaskView] = useState<"list" | "calendar">("list");
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isProjectFormOpen, setIsProjectFormOpen] = useState(false);
  const [isAiNoticeOpen, setIsAiNoticeOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentUserError, setCurrentUserError] = useState("");

  function handleCommentCreated(taskId: string, comment: TaskComment) {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId
          ? { ...task, comments: [...task.comments, comment] }
          : task,
      ),
    );
  }

  async function handleSaveProject(name: string, description: string) {
    if (!projectId) throw new Error("Identifiant du projet manquant.");
    const result = await updateProject(projectId, { name, description });
    setProject(result.data.project);
    setIsProjectFormOpen(false);
  }

  async function handleSaveTask(taskInput: TaskInput) {
    if (!projectId) throw new Error("Identifiant du projet manquant.");

    const result = editingTask
      ? await updateProjectTask(projectId, editingTask.id, taskInput)
      : await createProjectTask(projectId, taskInput);
    const savedTask = result.data.task;

    setTasks((currentTasks) =>
      sortTasks(
        editingTask
          ? currentTasks.map((task) =>
              task.id === savedTask.id ? savedTask : task,
            )
          : [...currentTasks, savedTask],
      ),
    );
    setEditingTask(null);
    setIsTaskFormOpen(false);
  }

  function openCreateTask() {
    setEditingTask(null);
    setIsTaskFormOpen(true);
  }

  useEffect(() => {
    getCurrentUser()
      .then(setCurrentUser)
      .catch((loadError: unknown) => {
        setCurrentUserError(
          loadError instanceof Error
            ? loadError.message
            : "Impossible de charger votre profil.",
        );
      });
  }, []);

  const filteredTasks = useMemo(() => {
    const query = taskSearch.trim().toLocaleLowerCase("fr");

    return tasks.filter((task) => {
      const matchesStatus =
        taskStatusFilter === "ALL" || task.status === taskStatusFilter;

      const searchableText = [
        task.title,
        task.description ?? "",
        ...task.assignees.map(
          (assignee) => assignee.user.name ?? assignee.user.email,
        ),
      ]
        .join(" ")
        .toLocaleLowerCase("fr");

      return matchesStatus && searchableText.includes(query);
    });
  }, [tasks, taskSearch, taskStatusFilter]);

  useEffect(() => {
    if (!projectId) return;
    const currentProjectId = projectId;

    async function loadProject() {
      try {
        const result = await getProject(currentProjectId);
        setProject(result.data.project);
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

    void loadProject();
  }, [projectId]);

  useEffect(() => {
    if (!projectId) return;
    const currentProjectId = projectId;

    async function loadTasks() {
      try {
        const result = await getProjectTasks(currentProjectId);
        setTasks(result.data.tasks);
      } catch (loadError) {
        setTasksError(
          loadError instanceof Error
            ? loadError.message
            : "Une erreur est survenue.",
        );
      } finally {
        setTasksLoading(false);
      }
    }

    void loadTasks();
  }, [projectId]);

  return (
    <main className={style.page}>
      <DashboardNavigation activePage="projects" />

      <div className={style.content}>
        {!projectId && (
          <p className={`${style.message} ${style.error}`} role="alert">
            Identifiant du projet manquant.
          </p>
        )}

        {projectId && loading && (
          <p className={style.message} role="status">
            Chargement du projet...
          </p>
        )}

        {projectId && !loading && error && (
          <p className={`${style.message} ${style.error}`} role="alert">
            {error}
          </p>
        )}

        {projectId && !loading && !error && project && (
          <>
            <header className={style.projectHeader}>
              <Link
                href="/projects"
                className={style.backLink}
                aria-label="Retour à la liste des projets"
              >
                <svg aria-hidden="true" viewBox="0 0 16 16">
                  <path d="M14 8H2m0 0 5-5m-5 5 5 5" />
                </svg>
              </Link>

              <div className={style.projectInfo}>
                <div className={style.projectNameRow}>
                  <h1>{project.name}</h1>
                  {project.userRole === "ADMIN" && (
                    <button
                      type="button"
                      className={style.editProject}
                      onClick={() => setIsProjectFormOpen(true)}
                    >
                      Modifier
                    </button>
                  )}
                </div>
                <p>{project.description ?? "Aucune description renseignée."}</p>
              </div>

              <div className={style.projectActions}>
                <button
                  type="button"
                  className={style.createTaskButton}
                  onClick={openCreateTask}
                >
                  Créer une tâche
                </button>
                <button
                  type="button"
                  className={style.aiButton}
                  onClick={() => setIsAiNoticeOpen(true)}
                >
                  <svg aria-hidden="true" viewBox="0 0 16 16">
                    <path d="m8 1 1.5 5.5L15 8l-5.5 1.5L8 15 6.5 9.5 1 8l5.5-1.5L8 1Z" />
                  </svg>
                  IA
                </button>
              </div>
            </header>

            <section
              className={style.contributors}
              aria-labelledby="project-contributors-title"
            >
              <div className={style.contributorHeading}>
                <h2 id="project-contributors-title">Contributeurs</h2>
                <span>{project.members.length + 1} personnes</span>
              </div>

              <div className={style.contributorList}>
                <div className={style.contributor}>
                  <span className={style.ownerAvatar} aria-hidden="true">
                    {getInitials(project.owner.name, project.owner.email)}
                  </span>
                  <span className={style.ownerRole}>Propriétaire</span>
                  <span className={style.contributorName}>
                    {project.owner.name?.trim() || project.owner.email}
                  </span>
                </div>

                {project.members.map((member) => (
                  <div className={style.contributor} key={member.id}>
                    <span className={style.memberAvatar} aria-hidden="true">
                      {getInitials(member.user.name, member.user.email)}
                    </span>
                    <span className={style.contributorName}>
                      {member.user.name?.trim() || member.user.email}
                    </span>
                  </div>
                ))}
              </div>
            </section>
            <section
              className={style.tasks}
              aria-labelledby="project-tasks-title"
            >
              <header className={style.tasksHeader}>
                <div className={style.tasksHeading}>
                  <h2 id="project-tasks-title">Tâches</h2>
                  <p>Par ordre de priorité</p>
                </div>

                <div className={style.taskControls}>
                  <div
                    className={style.taskViewSwitcher}
                    role="group"
                    aria-label="Affichage des tâches"
                  >
                    <button
                      type="button"
                      className={`${style.taskViewButton} ${taskView === "list" ? style.viewActive : ""}`}
                      aria-pressed={taskView === "list"}
                      onClick={() => setTaskView("list")}
                    >
                      <Image src={listViewIcon} width={10} height={10} alt="" />
                      Liste
                    </button>
                    <button
                      type="button"
                      className={`${style.taskViewButton} ${taskView === "calendar" ? style.viewActive : ""}`}
                      aria-pressed={taskView === "calendar"}
                      onClick={() => setTaskView("calendar")}
                    >
                      <Image
                        src={calendarViewIcon}
                        width={10}
                        height={10}
                        alt=""
                      />
                      Calendrier
                    </button>
                  </div>

                  <label className={style.taskFilter}>
                    <span className={style.visuallyHidden}>
                      Filtrer les tâches par statut
                    </span>
                    <select
                      value={taskStatusFilter}
                      onChange={(event) =>
                        setTaskStatusFilter(
                          event.target.value as TaskStatus | "ALL",
                        )
                      }
                    >
                      <option value="ALL">Statut</option>
                      <option value="TODO">À faire</option>
                      <option value="IN_PROGRESS">En cours</option>
                      <option value="DONE">Terminée</option>
                      <option value="CANCELLED">Annulée</option>
                    </select>
                  </label>

                  <label className={style.searchField}>
                    <span className={style.visuallyHidden}>
                      Rechercher une tâche
                    </span>
                    <input
                      className={style.taskSearch}
                      type="search"
                      aria-label="Rechercher une tâche"
                      placeholder="Rechercher une tâche"
                      value={taskSearch}
                      onChange={(event) => setTaskSearch(event.target.value)}
                    />
                    <svg
                      className={style.searchIcon}
                      aria-hidden="true"
                      viewBox="0 0 20 20"
                    >
                      <circle cx="8.5" cy="8.5" r="5.5" />
                      <path d="m13 13 4 4" />
                    </svg>
                  </label>
                </div>
              </header>

              {tasksLoading && (
                <p className={style.message} role="status">
                  Chargement des tâches...
                </p>
              )}

              {!tasksLoading && tasksError && (
                <p className={`${style.message} ${style.error}`} role="alert">
                  {tasksError}
                </p>
              )}

              {!tasksLoading && !tasksError && tasks.length === 0 && (
                <p className={style.message}>Aucune tâche dans ce projet.</p>
              )}

              {!tasksLoading &&
                !tasksError &&
                tasks.length > 0 &&
                filteredTasks.length === 0 && (
                  <p className={style.message}>
                    Aucune tâche ne correspond à ces critères.
                  </p>
                )}

              {!tasksLoading &&
                !tasksError &&
                taskView === "list" &&
                filteredTasks.length > 0 && (
                  <div className={style.taskList}>
                    {filteredTasks.map((task) => (
                      <article className={style.taskCard} key={task.id}>
                        <div className={style.taskHeading}>
                          <div className={style.taskTitle}>
                            <h3>{task.title}</h3>
                            <span
                              className={`${style.taskStatus} ${taskStatusStyles[task.status]}`}
                            >
                              {taskStatusLabels[task.status]}
                            </span>
                          </div>

                          <details className={style.taskMenu}>
                            <summary aria-label={`Actions pour ${task.title}`}>
                              <svg aria-hidden="true" viewBox="0 0 16 16">
                                <circle cx="3" cy="8" r="1" />
                                <circle cx="8" cy="8" r="1" />
                                <circle cx="13" cy="8" r="1" />
                              </svg>
                            </summary>
                            <div className={style.taskMenuItems}>
                              <button
                                type="button"
                                onClick={(event) => {
                                  event.currentTarget
                                    .closest("details")
                                    ?.removeAttribute("open");
                                  setEditingTask(task);
                                }}
                              >
                                Modifier la tâche
                              </button>
                            </div>
                          </details>
                        </div>

                        {task.description && (
                          <p className={style.taskDescription}>
                            {task.description}
                          </p>
                        )}

                        <div className={style.taskMetadata}>
                          <span className={style.dueDate}>
                            Échéance :{" "}
                            <Image
                              src={calendar}
                              width={10}
                              height={10}
                              alt=""
                            ></Image>{" "}
                            {formatDueDate(task.dueDate)}
                          </span>

                          <div className={style.assignedTo}>
                            <span>Assigné à :</span>
                            {task.assignees.length > 0 ? (
                              task.assignees.map((assignee) => (
                                <span
                                  className={style.assignee}
                                  key={assignee.id}
                                  title={
                                    assignee.user.name ?? assignee.user.email
                                  }
                                >
                                  <span
                                    className={style.assigneeAvatar}
                                    aria-hidden="true"
                                  >
                                    {getInitials(
                                      assignee.user.name,
                                      assignee.user.email,
                                    )}
                                  </span>
                                  <span className={style.assigneeName}>
                                    {assignee.user.name?.trim() ||
                                      assignee.user.email}
                                  </span>
                                </span>
                              ))
                            ) : (
                              <span>Personne</span>
                            )}
                          </div>
                        </div>

                        <TaskComments
                          projectId={project.id}
                          task={task}
                          currentUser={currentUser}
                          currentUserError={currentUserError}
                          onCommentCreated={(comment) =>
                            handleCommentCreated(task.id, comment)
                          }
                        />
                      </article>
                    ))}
                  </div>
                )}

              {!tasksLoading &&
                !tasksError &&
                taskView === "calendar" &&
                filteredTasks.length > 0 && (
                  <ProjectTaskCalendar tasks={filteredTasks} />
                )}
            </section>
          </>
        )}
      </div>

      <footer className={style.footer}>
        <span className={style.footerBrand}>ABRICOT</span>
        <span>Abricot 2025</span>
      </footer>

      {isProjectFormOpen && project && (
        <ProjectFormModal
          title="Modifier le projet"
          submitLabel="Enregistrer"
          initialName={project.name}
          initialDescription={project.description ?? ""}
          onClose={() => setIsProjectFormOpen(false)}
          onSubmit={handleSaveProject}
        />
      )}

      {(isTaskFormOpen || editingTask) && project && (
        <TaskFormModal
          task={editingTask ?? undefined}
          users={[
            project.owner,
            ...project.members.map((member) => member.user),
          ]}
          onClose={() => {
            setIsTaskFormOpen(false);
            setEditingTask(null);
          }}
          onSubmit={handleSaveTask}
        />
      )}

      {isAiNoticeOpen && (
        <div className={style.aiOverlay}>
          <section
            className={style.aiDialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ai-dialog-title"
          >
            <header>
              <h2 id="ai-dialog-title">Concevoir une tâche avec l’IA</h2>
              <button
                type="button"
                aria-label="Fermer"
                onClick={() => setIsAiNoticeOpen(false)}
              >
                ×
              </button>
            </header>
            <p>
              La génération par IA n’est pas encore connectée. Vous pouvez créer
              votre tâche manuellement dès maintenant.
            </p>
            <button
              type="button"
              className={style.aiManualButton}
              onClick={() => {
                setIsAiNoticeOpen(false);
                openCreateTask();
              }}
            >
              Créer une tâche manuellement
            </button>
          </section>
        </div>
      )}
    </main>
  );
}

export default ProjectDetailsPage;
