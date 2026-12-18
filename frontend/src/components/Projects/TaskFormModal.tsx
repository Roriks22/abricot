"use client";

import { useState, type FormEvent } from "react";
import type { ProjectUser } from "@/types/project";
import type { Task, TaskInput, TaskPriority, TaskStatus } from "@/types/task";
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

const priorities: Array<{ value: TaskPriority; label: string }> = [
  { value: "LOW", label: "Basse" },
  { value: "MEDIUM", label: "Moyenne" },
  { value: "HIGH", label: "Haute" },
  { value: "URGENT", label: "Urgente" },
];

function getDisplayName(user: ProjectUser) {
  return user.name?.trim() || user.email;
}

function TaskFormModal({ task, users, onClose, onSubmit }: TaskFormModalProps) {
  const [selectedAssignees, setSelectedAssignees] = useState<string[]>(
    task?.assignees.map((assignee) => assignee.userId) ?? [],
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const dueDate = String(formData.get("dueDate") ?? "");

    try {
      await onSubmit({
        title: String(formData.get("title") ?? "").trim(),
        description: String(formData.get("description") ?? "").trim(),
        status: String(formData.get("status")) as TaskStatus,
        priority: String(formData.get("priority")) as TaskPriority,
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

  const dueDateValue = task?.dueDate
    ? new Date(task.dueDate).toISOString().slice(0, 10)
    : "";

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
            {task ? "Modifier la tâche" : "Créer une tâche"}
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

        <form className={style.form} onSubmit={handleSubmit}>
          <label>
            Nom de la tâche
            <input
              name="title"
              type="text"
              required
              minLength={2}
              maxLength={200}
              defaultValue={task?.title ?? ""}
            />
          </label>

          <label>
            Description
            <textarea
              name="description"
              rows={3}
              maxLength={1000}
              defaultValue={task?.description ?? ""}
            />
          </label>

          <div className={style.fieldRow}>
            <label>
              Statut
              <select name="status" defaultValue={task?.status ?? "TODO"}>
                {statuses.map((status) => (
                  <option value={status.value} key={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Priorité
              <select name="priority" defaultValue={task?.priority ?? "MEDIUM"}>
                {priorities.map((priority) => (
                  <option value={priority.value} key={priority.value}>
                    {priority.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label>
            Échéance
            <input name="dueDate" type="date" defaultValue={dueDateValue} />
          </label>

          <fieldset className={style.assignees}>
            <legend>Assigner à</legend>
            {users.map((user) => (
              <label className={style.assigneeOption} key={user.id}>
                <input
                  type="checkbox"
                  checked={selectedAssignees.includes(user.id)}
                  onChange={(event) => {
                    setSelectedAssignees((current) =>
                      event.target.checked
                        ? [...current, user.id]
                        : current.filter((userId) => userId !== user.id),
                    );
                  }}
                />
                <span>{getDisplayName(user)}</span>
              </label>
            ))}
          </fieldset>

          {error && (
            <p className={style.error} role="alert">
              {error}
            </p>
          )}

          <div className={style.actions}>
            <button
              type="button"
              className={style.cancelButton}
              onClick={onClose}
              disabled={isSubmitting}
            >
              Annuler
            </button>
            <button
              type="submit"
              className={style.submitButton}
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "Enregistrement..."
                : task
                  ? "Enregistrer"
                  : "Créer la tâche"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default TaskFormModal;
