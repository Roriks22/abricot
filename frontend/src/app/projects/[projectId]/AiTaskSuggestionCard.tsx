"use client";

import { useState } from "react";
import type { AiTaskSuggestion } from "@/types/task";
import style from "./AiTaskModal.module.scss";

type EditableSuggestion = AiTaskSuggestion & { id: string };

type AiTaskSuggestionCardProps = {
  suggestion: EditableSuggestion;
  isEditing: boolean;
  isAdding: boolean;
  onEdit: (suggestionId: string) => void;
  onCancel: () => void;
  onSave: (suggestion: EditableSuggestion) => void;
  onDelete: (suggestionId: string) => void;
};

/** Affiche une proposition IA et gère son édition temporaire. */
function AiTaskSuggestionCard({
  suggestion,
  isEditing,
  isAdding,
  onEdit,
  onCancel,
  onSave,
  onDelete,
}: AiTaskSuggestionCardProps) {
  const [draft, setDraft] = useState(suggestion);

  function startEditing() {
    setDraft({ ...suggestion });
    onEdit(suggestion.id);
  }

  function save() {
    if (!draft.title.trim()) return;
    onSave(draft);
  }

  return (
    <article className={style.suggestion}>
      {isEditing ? (
        <div className={style.suggestionEditor}>
          <input
            aria-label="Nom de la tâche"
            maxLength={100}
            value={draft.title}
            disabled={isAdding}
            onChange={(event) =>
              setDraft((current) => ({ ...current, title: event.target.value }))
            }
          />
          <textarea
            aria-label="Description de la tâche"
            maxLength={500}
            rows={2}
            value={draft.description}
            disabled={isAdding}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                description: event.target.value,
              }))
            }
          />
        </div>
      ) : (
        <div className={style.suggestionContent}>
          <h3>{suggestion.title}</h3>
          <p>{suggestion.description}</p>
        </div>
      )}

      <div className={style.suggestionActions}>
        {isEditing ? (
          <>
            <button type="button" disabled={isAdding} onClick={onCancel}>
              Annuler
            </button>
            <span aria-hidden="true">|</span>
            <button
              type="button"
              disabled={!draft.title.trim() || isAdding}
              onClick={save}
            >
              Enregistrer
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              disabled={isAdding}
              onClick={() => onDelete(suggestion.id)}
            >
              <svg aria-hidden="true" viewBox="0 0 16 16">
                <path d="M3 4h10M6 4V2.5h4V4m2 0-.7 9H4.7L4 4m2.5 2v5m3-5v5" />
              </svg>
              Supprimer
            </button>
            <span aria-hidden="true">|</span>
            <button
              type="button"
              disabled={isAdding}
              onClick={startEditing}
            >
              <svg aria-hidden="true" viewBox="0 0 16 16">
                <path d="m10.8 2.2 3 3L6 13H3v-3l7.8-7.8ZM9.5 3.5l3 3" />
              </svg>
              Modifier
            </button>
          </>
        )}
      </div>
    </article>
  );
}

export default AiTaskSuggestionCard;
