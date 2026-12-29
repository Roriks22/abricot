"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import type { ProjectUser } from "@/types/project";
import { searchUsers } from "@/services/user";
import style from "./ProjectFormModal.module.scss";

type ProjectFormModalProps = {
  title: string;
  submitLabel: string;
  initialName?: string;
  initialDescription?: string;
  initialCollaborators?: ProjectUser[];
  excludeUserId?: string;
  isEditing?: boolean;
  onClose: () => void;
  onSubmit: (
    name: string,
    description: string,
    collaborators: ProjectUser[],
  ) => Promise<void>;
};

function getDisplayName(user: ProjectUser) {
  return user.name?.trim() || user.email;
}

function ProjectFormModal({
  title,
  submitLabel,
  initialName = "",
  initialDescription = "",
  initialCollaborators = [],
  excludeUserId,
  isEditing = false,
  onClose,
  onSubmit,
}: ProjectFormModalProps) {
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [selectedCollaborators, setSelectedCollaborators] = useState<
    ProjectUser[]
  >(initialCollaborators);
  const [isCollaboratorMenuOpen, setIsCollaboratorMenuOpen] = useState(false);
  const [availableUsers, setAvailableUsers] = useState<ProjectUser[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [availableUsersError, setAvailableUsersError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let isCurrentRequest = true;

    searchUsers("")
      .then((users) => {
        if (isCurrentRequest) {
          setAvailableUsers(
            users.filter((user) => user.id !== excludeUserId),
          );
        }
      })
      .catch((loadFailure: unknown) => {
        if (isCurrentRequest) {
          setAvailableUsersError(
            loadFailure instanceof Error
              ? loadFailure.message
              : "Impossible de charger les contributeurs.",
          );
        }
      })
      .finally(() => {
        if (isCurrentRequest) setIsLoadingUsers(false);
      });

    return () => {
      isCurrentRequest = false;
    };
  }, [excludeUserId]);

  const hasChanges = useMemo(() => {
    const initialIds = initialCollaborators
      .map((user) => user.id)
      .sort()
      .join(",");
    const selectedIds = selectedCollaborators
      .map((user) => user.id)
      .sort()
      .join(",");

    return (
      name.trim() !== initialName.trim() ||
      description.trim() !== initialDescription.trim() ||
      selectedIds !== initialIds
    );
  }, [
    description,
    initialCollaborators,
    initialDescription,
    initialName,
    name,
    selectedCollaborators,
  ]);
  const canSubmit =
    name.trim().length >= 2 &&
    description.trim().length > 0 &&
    (!isEditing || hasChanges);

  /** Ajoute ou retire un contributeur sans modifier les autres sélections. */
  function toggleCollaborator(user: ProjectUser) {
    setSelectedCollaborators((current) =>
      current.some((selected) => selected.id === user.id)
        ? current.filter((selected) => selected.id !== user.id)
        : [...current, user],
    );
  }

  /** Transmet les informations du projet et ses contributeurs à la page. */
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await onSubmit(name.trim(), description.trim(), selectedCollaborators);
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
            Titre*
            <input
              name="name"
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>

          <label>
            Description*
            <textarea
              name="description"
              rows={2}
              required
              maxLength={500}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>

          <div className={style.collaboratorField}>
            <label htmlFor="project-collaborators">Contributeurs</label>
            <div className={style.collaboratorSelect}>
              <button
                type="button"
                id="project-collaborators"
                className={style.collaboratorTrigger}
                aria-expanded={isCollaboratorMenuOpen}
                aria-controls="project-collaborator-options"
                onClick={() =>
                  setIsCollaboratorMenuOpen((isOpen) => !isOpen)
                }
              >
                <span>
                  {selectedCollaborators.length
                    ? `${selectedCollaborators.length} collaborateur${selectedCollaborators.length > 1 ? "s" : ""}`
                    : "Choisir un ou plusieurs collaborateurs"}
                </span>
                <svg aria-hidden="true" viewBox="0 0 16 16">
                  <path d="m3 6 5 5 5-5" />
                </svg>
              </button>

              {isCollaboratorMenuOpen && (
                <div
                  className={style.collaboratorOptions}
                  id="project-collaborator-options"
                >
                  <div className={style.collaboratorResults} role="group">
                    {isLoadingUsers && <p role="status">Chargement...</p>}
                    {availableUsersError && (
                      <p className={style.error} role="alert">
                        {availableUsersError}
                      </p>
                    )}
                    {!isLoadingUsers &&
                      !availableUsersError &&
                      availableUsers.length === 0 && (
                        <p>Aucun utilisateur trouvé.</p>
                      )}
                    {availableUsers.map((user) => {
                      const isSelected = selectedCollaborators.some(
                        (selected) => selected.id === user.id,
                      );

                      return (
                        <label
                          className={style.collaboratorOption}
                          key={user.id}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleCollaborator(user)}
                          />
                          <span>{getDisplayName(user)}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {error && (
            <p className={style.error} role="alert">
              {error}
            </p>
          )}

          <div className={style.actions}>
            <button
              type="submit"
              className={style.submitButton}
              disabled={isSubmitting || !canSubmit}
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
