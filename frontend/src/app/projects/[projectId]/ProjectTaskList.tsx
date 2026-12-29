import Image from "next/image";
import type { Task, TaskComment, TaskStatus } from "@/types/task";
import type { User } from "@/types/auth";
import calendar from "@/assets/images/calendar.png";
import TaskComments from "./TaskComments";
import style from "./ProjectDetails.module.scss";
import { formatDueDate, getInitials } from "./projectUtils";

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

type ProjectTaskListProps = {
  tasks: Task[];
  projectId: string;
  currentUser: User | null;
  currentUserError: string;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => Promise<void>;
  onCommentCreated: (taskId: string, comment: TaskComment) => void;
  onCommentUpdated: (taskId: string, comment: TaskComment) => void;
  onCommentDeleted: (taskId: string, commentId: string) => void;
  isProjectAdmin: boolean;
};

/** Affiche les tâches du projet et transmet les actions à la page parente. */
function ProjectTaskList({
  tasks,
  projectId,
  currentUser,
  currentUserError,
  onEditTask,
  onDeleteTask,
  onCommentCreated,
  onCommentUpdated,
  onCommentDeleted,
  isProjectAdmin,
}: ProjectTaskListProps) {
  return (
    <div className={style.taskList}>
      {tasks.map((task) => (
        <article
          className={style.taskCard}
          id={`task-${task.id}`}
          key={task.id}
        >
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
                    onEditTask(task);
                  }}
                >
                  Modifier la tâche
                </button>
                <button
                  type="button"
                  className={style.dangerMenuItem}
                  onClick={(event) => {
                    event.currentTarget
                      .closest("details")
                      ?.removeAttribute("open");
                    void onDeleteTask(task);
                  }}
                >
                  Supprimer la tâche
                </button>
              </div>
            </details>
          </div>

          {task.description && (
            <p className={style.taskDescription}>{task.description}</p>
          )}

          <div className={style.taskMetadata}>
            <span className={style.dueDate}>
              Échéance :{" "}
              <Image src={calendar} width={10} height={10} alt="" />{" "}
              {formatDueDate(task.dueDate)}
            </span>

            <div className={style.assignedTo}>
              <span>Assigné à :</span>
              {task.assignees.length > 0 ? (
                task.assignees.map((assignee) => (
                  <span
                    className={style.assignee}
                    key={assignee.id}
                    title={assignee.user.name ?? assignee.user.email}
                  >
                    <span className={style.assigneeAvatar} aria-hidden="true">
                      {getInitials(assignee.user.name, assignee.user.email)}
                    </span>
                    <span className={style.assigneeName}>
                      {assignee.user.name?.trim() || assignee.user.email}
                    </span>
                  </span>
                ))
              ) : (
                <span>Personne</span>
              )}
            </div>
          </div>

          <TaskComments
            projectId={projectId}
            task={task}
            currentUser={currentUser}
            currentUserError={currentUserError}
            onCommentCreated={(comment) =>
              onCommentCreated(task.id, comment)
            }
            onCommentUpdated={(comment) =>
              onCommentUpdated(task.id, comment)
            }
            onCommentDeleted={(commentId) =>
              onCommentDeleted(task.id, commentId)
            }
            isProjectAdmin={isProjectAdmin}
          />
        </article>
      ))}
    </div>
  );
}

export default ProjectTaskList;
