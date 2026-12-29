"use client";

import { useState, type FormEvent } from "react";
import {
  createProjectTask,
  generateProjectTaskSuggestions,
} from "@/services/task";
import type {
  AiTaskSuggestion,
  Task,
} from "@/types/task";
import AiTaskSuggestionCard from "./AiTaskSuggestionCard";
import style from "./AiTaskModal.module.scss";

type EditableSuggestion = AiTaskSuggestion & { id: string };

type AiTaskModalProps = {
  projectId: string;
  onClose: () => void;
  onTasksAdded: (tasks: Task[]) => void;
};

/** Génère, modifie et enregistre les propositions de tâches d’un projet. */
function AiTaskModal({
  projectId,
  onClose,
  onTasksAdded,
}: AiTaskModalProps) {
  const [prompt, setPrompt] = useState("");
  const [suggestions, setSuggestions] = useState<EditableSuggestion[]>([]);
  const [editingSuggestionId, setEditingSuggestionId] = useState<string | null>(
    null,
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState("");

  /** Génère de nouvelles propositions sans supprimer les précédentes. */
  async function handleGenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!prompt.trim()) return;

    setIsGenerating(true);
    setError("");
    try {
      const result = await generateProjectTaskSuggestions(
        projectId,
        prompt.trim(),
      );
      setSuggestions((current) => [
        ...current,
        ...result.data.tasks.map((suggestion) => ({
          ...suggestion,
          id: crypto.randomUUID(),
        })),
      ]);
      setPrompt("");
    } catch (generationError) {
      setError(
        generationError instanceof Error
          ? generationError.message
          : "Impossible de générer des propositions.",
      );
    } finally {
      setIsGenerating(false);
    }
  }

  function saveSuggestion(updatedSuggestion: EditableSuggestion) {
    setSuggestions((current) =>
      current.map((suggestion) =>
        suggestion.id === updatedSuggestion.id
          ? updatedSuggestion
          : suggestion,
      ),
    );
    setEditingSuggestionId(null);
  }

  function deleteSuggestion(suggestionId: string) {
    setSuggestions((current) =>
      current.filter((suggestion) => suggestion.id !== suggestionId),
    );
    if (editingSuggestionId === suggestionId) setEditingSuggestionId(null);
  }

  /**
   * Ajoute les tâches une par une afin de conserver celles qui échouent pour réessayer.
   */
  async function handleAddTasks() {
    if (suggestions.length === 0) return;

    setIsAdding(true);
    setError("");
    const createdTasks: Task[] = [];

    try {
      for (const suggestion of suggestions) {
        const result = await createProjectTask(projectId, {
          title: suggestion.title,
          description: suggestion.description,
          status: "TODO",
          priority: "MEDIUM",
          dueDate: null,
          assigneeIds: [],
        });
        createdTasks.push(result.data.task);
        setSuggestions((current) =>
          current.filter((item) => item.id !== suggestion.id),
        );
      }

      onTasksAdded(createdTasks);
      onClose();
    } catch (addError) {
      if (createdTasks.length > 0) onTasksAdded(createdTasks);
      const message =
        addError instanceof Error
          ? addError.message
          : "Impossible d’ajouter les tâches.";
      setError(
        createdTasks.length > 0
          ? `${createdTasks.length} tâche(s) ajoutée(s). ${message}`
          : message,
      );
    } finally {
      setIsAdding(false);
    }
  }

  return (
    <div className={style.overlay}>
      <section
        className={style.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-dialog-title"
        aria-busy={isGenerating || isAdding}
      >
        <header className={style.header}>
          <h2 id="ai-dialog-title">
            <svg aria-hidden="true" viewBox="0 0 16 16">
              <path d="m8 1 1.5 5.5L15 8l-5.5 1.5L8 15 6.5 9.5 1 8l5.5-1.5L8 1Z" />
            </svg>
            {suggestions.length > 0 ? "Vos tâches..." : "Créer une tâche"}
          </h2>
          <button
            type="button"
            aria-label="Fermer"
            disabled={isAdding}
            onClick={onClose}
          >
            ×
          </button>
        </header>

        <div className={style.body}>
          {suggestions.length > 0 && (
            <div className={style.suggestionList}>
              {suggestions.map((suggestion) => (
                <AiTaskSuggestionCard
                  key={suggestion.id}
                  suggestion={suggestion}
                  isEditing={editingSuggestionId === suggestion.id}
                  isAdding={isAdding}
                  onEdit={setEditingSuggestionId}
                  onCancel={() => setEditingSuggestionId(null)}
                  onSave={saveSuggestion}
                  onDelete={deleteSuggestion}
                />
              ))}
            </div>
          )}

          {isGenerating && (
            <p className={style.loading} role="status">
              L’IA prépare vos tâches...
            </p>
          )}
          {error && (
            <p className={style.error} role="alert">
              {error}
            </p>
          )}

          {suggestions.length > 0 && (
            <button
              type="button"
              className={style.addButton}
              disabled={
                isAdding || isGenerating || editingSuggestionId !== null
              }
              onClick={handleAddTasks}
            >
              {isAdding ? "Ajout en cours..." : "+ Ajouter les tâches"}
            </button>
          )}
        </div>

        <div
          className={`${style.composerSection} ${
            suggestions.length > 0 ? style.composerWithDivider : ""
          }`}
        >
          <form className={style.composer} onSubmit={handleGenerate}>
            <textarea
              aria-label="Décrivez les tâches à générer"
              maxLength={2000}
              placeholder="Décrivez les tâches que vous souhaitez ajouter..."
              rows={1}
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
            />
            <button
              type="submit"
              aria-label="Générer des tâches avec l’IA"
              disabled={!prompt.trim() || isGenerating || isAdding}
            >
              <svg aria-hidden="true" viewBox="0 0 16 16">
                <path d="m8 1 1.5 5.5L15 8l-5.5 1.5L8 15 6.5 9.5 1 8l5.5-1.5L8 1Z" />
              </svg>
            </button>
          </form>
          <p className={style.privacyNote}>
            Votre demande et le contexte du projet sont envoyés à OpenAI.
          </p>
        </div>
      </section>
    </div>
  );
}

export default AiTaskModal;
