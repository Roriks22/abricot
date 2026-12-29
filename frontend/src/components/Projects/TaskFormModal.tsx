"use client";

import { useState, type FormEvent } from "react";
import type { ProjectUser } from "@/types/project";
import type { Task, TaskInput, TaskStatus } from "@/types/task";
import style from "./TaskFormModal.module.scss";

type TaskFormModalProps = {
  task?: Task;
  users: ProjectUser[];
  onClose: () => void;
  onSubmit: (task: TaskInput) => Promise<void>;
};

const statuses: Array<{ value: TaskStatus; label: string }> = [
  { value: "TODO", label: "À faire" },
  { value: "IN_PROGRESS", label: "En cours" },
  { value: "DONE", label: "Terminée" },
  { value: "CANCELLED", label: "Annulée" },
];

const statusStyles: Record<TaskStatus, string> = {
  TODO: style.statusTodo,
  IN_PROGRESS: style.statusInProgress,
  DONE: style.statusDone,
  CANCELLED: style.statusCancelled,
};

function getDisplayName(user: ProjectUser) {
  return user.name?.trim() || user.email;
}

function TaskFormModal({ task, users, onClose, onSubmit }: TaskFormModalProps) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [dueDate, setDueDate] = useState(
    task?.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : "",
  );
  const [selectedAssignees, setSelectedAssignees] = useState<string[]>(
    task?.assignees.map((assignee) => assignee.userId) ?? [],
  );
  const [selectedStatus, setSelectedStatus] = useState<TaskStatus>(
    task?.status ?? "TODO",
  );
  const [isAssigneeMenuOpen, setIsAssigneeMenuOpen] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const visibleStatuses =
    task?.status === "CANCELLED"
      ? statuses
      : statuses.filter((status) => status.value !== "CANCELLED");
  const canCreateTask =
    title.trim().length >= 2 && description.trim().length > 0 && dueDate !== "";

  /** Transmet les valeurs au parent et affiche les éventuelles erreurs. */
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        status: selectedStatus,
        priority: task?.priority ?? "MEDIUM",
        dueDate: dueDate ? new Date(`${dueDate}T12:00:00`).toISOString() : null,
        assigneeIds: selectedAssignees,
      });
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Impossible d’enregistrer la tâche.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  /** Ajoute ou retire un utilisateur de la liste des personnes assignées. */
  function toggleAssignee(userId: string, isSelected: boolean) {
    setSelectedAssignees((current) =>
      isSelected
        ? [...current, userId]
        : current.filter((selectedId) => selectedId !== userId),
    );
    if (task) setIsDirty(true);
  }

  return (
    <div className={style.overlay}>
      <section
        className={style.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-form-title"
      >
        <header className={style.header}>
          <h2 id="task-form-title">
            {task ? "Modifier" : "Créer une tâche"}
          </h2>
          <button
            type="button"
            className={style.closeButton}
            aria-label="Fermer"
            onClick={onClose}
          >
            ×
          </button>
        </header>

        <form
          className={style.form}
          onChange={() => {
            if (task) setIsDirty(true);
          }}
          onSubmit={handleSubmit}
        >
          <label>
            Titre{task ? "" : "*"}
            <input
              name="title"
              type="text"
              required
              minLength={2}
              maxLength={200}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </label>

          <label>
            Description{task ? "" : "*"}
            <textarea
              name="description"
              rows={2}
              required={!task}
              maxLength={1000}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>

          <label>
            Échéance{task ? "" : "*"}
            <input
              name="dueDate"
              type="date"
              required={!task}
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
            />
          </label>

          <div className={style.assigneeField}>
            <span>Assigné à :</span>
            <div className={style.assigneeSelect}>
              <button
                type="button"
                className={style.assigneeTrigger}
                aria-expanded={isAssigneeMenuOpen}
                aria-controls="task-assignees"
                onClick={() => setIsAssigneeMenuOpen((isOpen) => !isOpen)}
              >
                <span>
                  {selectedAssignees.length
                    ? `${selectedAssignees.length} collaborateur${selectedAssignees.length > 1 ? "s" : ""}`
                    : "Choisir un ou plusieurs collaborateurs"}
                </span>
                <svg aria-hidden="true" viewBox="0 0 16 16">
                  <path d="m3 6 5 5 5-5" />
                </svg>
              </button>
              {isAssigneeMenuOpen && (
                <div
                  className={style.assigneeOptions}
                  id="task-assignees"
                  role="group"
                  aria-label="Collaborateurs assignés"
                >
                  {users.map((user) => (
                    <label className={style.assigneeOption} key={user.id}>
                      <input
                        type="checkbox"
                        checked={selectedAssignees.includes(user.id)}
                        onChange={(event) =>
                          toggleAssignee(user.id, event.target.checked)
                        }
                      />
                      <span>{getDisplayName(user)}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>

          <fieldset className={style.statusField}>
            <legend>Statut :</legend>
            <div className={style.statusOptions}>
              {visibleStatuses.map((status) => (
                <button
                  type="button"
                  key={status.value}
                  className={`${style.statusOption} ${statusStyles[status.value]} ${task && selectedStatus === status.value ? style.statusSelected : ""}`}
                  aria-pressed={selectedStatus === status.value}
                  onClick={() => {
                    setSelectedStatus(status.value);
                    if (task) setIsDirty(true);
                  }}
                >
                  {status.label}
                </button>
              ))}
            </div>
          </fieldset>

          {error && (
            <p className={style.error} role="alert">
              {error}
            </p>
          )}

          <div className={`${style.actions} ${task ? style.editActions : ""}`}>
            {!task && (
              <button
                type="submit"
                className={style.submitButton}
                disabled={isSubmitting || !canCreateTask}
              >
                {isSubmitting ? "Ajout..." : "+ Ajouter une tâche"}
              </button>
            )}
            {task && (
              <button
                type="submit"
                className={style.submitButton}
                disabled={isSubmitting || !isDirty}
              >
                {isSubmitting ? "Enregistrement..." : "Enregistrer"}
              </button>
            )}
          </div>
        </form>
      </section>
    </div>
  );
}

export default TaskFormModal;
