"use client";

import { useState, type FormEvent } from "react";
import style from "./ProjectFormModal.module.scss";

type ProjectFormModalProps = {
  title: string;
  submitLabel: string;
  initialName?: string;
  initialDescription?: string;
  onClose: () => void;
  onSubmit: (name: string, description: string) => Promise<void>;
};

function ProjectFormModal({
  title,
  submitLabel,
  initialName = "",
  initialDescription = "",
  onClose,
  onSubmit,
}: ProjectFormModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);

    try {
      await onSubmit(
        String(formData.get("name") ?? "").trim(),
        String(formData.get("description") ?? "").trim(),
      );
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Impossible d’enregistrer le projet.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className={style.overlay}>
      <section
        className={style.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-form-title"
      >
        <header className={style.header}>
          <h2 id="project-form-title">{title}</h2>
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
            Nom du projet
            <input
              name="name"
              type="text"
              required
              minLength={2}
              maxLength={100}
              defaultValue={initialName}
            />
          </label>

          <label>
            Description
            <textarea
              name="description"
              rows={4}
              maxLength={500}
              defaultValue={initialDescription}
            />
          </label>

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
              {isSubmitting ? "Enregistrement..." : submitLabel}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default ProjectFormModal;
