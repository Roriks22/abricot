"use client";

import { useState, type FormEvent } from "react";
import { createTaskComment } from "@/services/task";
import type { User } from "@/types/auth";
import type { Task, TaskComment } from "@/types/task";
import style from "./ProjectDetails.module.scss";

type TaskCommentsProps = {
  projectId: string;
  task: Task;
  currentUser: User | null;
  currentUserError: string;
  onCommentCreated: (comment: TaskComment) => void;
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
}: TaskCommentsProps) {
  const [content, setContent] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");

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
