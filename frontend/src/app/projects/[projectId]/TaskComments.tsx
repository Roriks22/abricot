"use client";

import { useState, type FormEvent } from "react";
import {
  createTaskComment,
  deleteTaskComment,
  updateTaskComment,
} from "@/services/task";
import type { User } from "@/types/auth";
import type { Task, TaskComment } from "@/types/task";
import style from "./ProjectDetails.module.scss";

type TaskCommentsProps = {
  projectId: string;
  task: Task;
  currentUser: User | null;
  currentUserError: string;
  onCommentCreated: (comment: TaskComment) => void;
  onCommentUpdated: (comment: TaskComment) => void;
  onCommentDeleted: (commentId: string) => void;
  isProjectAdmin: boolean;
};

function getInitials(name: string | null, email: string) {
  return (name?.trim() || email)
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

function getDisplayName(user: User) {
  return user.name?.trim() || user.email;
}

function formatCommentDate(createdAt: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(createdAt));
}

function TaskComments({
  projectId,
  task,
  currentUser,
  currentUserError,
  onCommentCreated,
  onCommentUpdated,
  onCommentDeleted,
  isProjectAdmin,
}: TaskCommentsProps) {
  const [content, setContent] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState("");
  const [commentActionError, setCommentActionError] = useState("");

  async function handleUpdateComment(comment: TaskComment) {
    const trimmedContent = editingContent.trim();
    if (!trimmedContent) return;

    setCommentActionError("");
    try {
      const result = await updateTaskComment(
        projectId,
        task.id,
        comment.id,
        trimmedContent,
      );
      onCommentUpdated(result.data.comment);
      setEditingCommentId(null);
      setEditingContent("");
    } catch (updateError) {
      setCommentActionError(
        updateError instanceof Error
          ? updateError.message
          : "Impossible de modifier le commentaire.",
      );
    }
  }

  async function handleDeleteComment(comment: TaskComment) {
    if (!window.confirm("Supprimer ce commentaire ?")) return;

    setCommentActionError("");
    try {
      await deleteTaskComment(projectId, task.id, comment.id);
      onCommentDeleted(comment.id);
    } catch (deleteError) {
      setCommentActionError(
        deleteError instanceof Error
          ? deleteError.message
          : "Impossible de supprimer le commentaire.",
      );
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedContent = content.trim();
    if (!trimmedContent) return;

    setError("");
    setIsSending(true);

    try {
      const result = await createTaskComment(
        projectId,
        task.id,
        trimmedContent,
      );
      onCommentCreated(result.data.comment);
      setContent("");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Impossible d’envoyer le commentaire.",
      );
    } finally {
      setIsSending(false);
    }
  }

  return (
    <details className={style.comments}>
      <summary>
        <span>Commentaires ({task.comments.length})</span>
        <svg aria-hidden="true" viewBox="0 0 16 16">
          <path d="m3 10 5-5 5 5" />
        </svg>
      </summary>
      <div className={style.commentPanel}>
        {task.comments.length > 0 && (
          <div className={style.commentList}>
            {task.comments.map((comment) => (
              <article className={style.commentRow} key={comment.id}>
                <span className={style.commentAvatar} aria-hidden="true">
                  {getInitials(comment.author.name, comment.author.email)}
                </span>
                <div className={style.commentBubble}>
                  <div className={style.commentHeader}>
                    <strong>
                      {comment.author.name?.trim() || comment.author.email}
                    </strong>
                    <time dateTime={comment.createdAt}>
                      {formatCommentDate(comment.createdAt)}
                    </time>
                  </div>
                  <p>{comment.content}</p>
                  {(comment.authorId === currentUser?.id ||
                    isProjectAdmin) && (
                    <div className={style.commentActionsInline}>
                      {comment.authorId === currentUser?.id && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCommentId(comment.id);
                            setEditingContent(comment.content);
                          }}
                        >
                          Modifier
                        </button>
                      )}
                      {(comment.authorId === currentUser?.id ||
                        isProjectAdmin) && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteComment(comment)}
                        >
                          Supprimer
                        </button>
                      )}
                    </div>
                  )}
                  {editingCommentId === comment.id && (
                    <div className={style.commentEditForm}>
                      <label className={style.visuallyHidden} htmlFor={`edit-comment-${comment.id}`}>
                        Modifier le commentaire
                      </label>
                      <textarea
                        id={`edit-comment-${comment.id}`}
                        value={editingContent}
                        maxLength={2000}
                        onChange={(event) =>
                          setEditingContent(event.target.value)
                        }
                      />
                      <div className={style.commentActionsInline}>
                        <button
                          type="button"
                          disabled={!editingContent.trim()}
                          onClick={() => void handleUpdateComment(comment)}
                        >
                          Enregistrer
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCommentId(null);
                            setEditingContent("");
                          }}
                        >
                          Annuler
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {currentUserError && (
          <p className={style.commentError} role="alert">
            {currentUserError}
          </p>
        )}
        {commentActionError && (
          <p className={style.commentError} role="alert">
            {commentActionError}
          </p>
        )}

        <div className={style.commentComposer}>
          <span
            className={`${style.commentAvatar} ${style.commentComposerAvatar}`}
            role="img"
            aria-label={
              currentUser
                ? `Votre profil : ${getDisplayName(currentUser)}`
                : "Votre profil"
            }
          >
            {currentUser
              ? getInitials(currentUser.name, currentUser.email)
              : "?"}
          </span>
          <form className={style.commentForm} onSubmit={handleSubmit}>
            <div className={style.commentInput}>
              <label
                className={style.visuallyHidden}
                htmlFor={`comment-${task.id}`}
              >
                Ajouter un commentaire
              </label>
              <textarea
                id={`comment-${task.id}`}
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder="Ajouter un commentaire..."
                maxLength={2000}
                rows={2}
                required
              />
            </div>
            {error && (
              <p className={style.commentError} role="alert">
                {error}
              </p>
            )}
            <div className={style.commentActions}>
              <button type="submit" disabled={!content.trim() || isSending}>
                {isSending ? "Envoi..." : "Envoyer"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </details>
  );
}

export default TaskComments;
