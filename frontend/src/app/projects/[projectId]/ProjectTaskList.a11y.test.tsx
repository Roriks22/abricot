import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { axe } from "jest-axe";
import ProjectTaskList from "./ProjectTaskList";
import type { Task } from "@/types/task";
import type { User } from "@/types/auth";

vi.mock("next/image", () => ({
  default: (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
    <img {...props} />
  ),
}));

vi.mock("./TaskComments", () => ({
  default: () => <section aria-label="Commentaires" />,
}));

describe("ProjectTaskList accessibility", () => {
  it("has no automatically detectable WCAG violations", async () => {
    const currentUser: User = {
      id: "user",
      email: "romain@example.com",
      name: "Romain",
    };
    const task = {
      id: "task",
      title: "Préparer la soutenance",
      description: "Ajouter les démonstrations",
      status: "TODO",
      priority: "HIGH",
      dueDate: "2026-12-30T12:00:00.000Z",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
      projectId: "project",
      creatorId: "user",
      creator: { id: "user", email: "romain@example.com", name: "Romain" },
      project: { id: "project", name: "Abricot" },
      assignees: [],
      comments: [],
    } as Task;

    const { container } = render(
      <ProjectTaskList
        tasks={[task]}
        projectId="project"
        currentUser={currentUser}
        currentUserError=""
        onEditTask={vi.fn()}
        onDeleteTask={vi.fn()}
        onCommentCreated={vi.fn()}
        onCommentUpdated={vi.fn()}
        onCommentDeleted={vi.fn()}
        isProjectAdmin
      />,
    );

    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });
});
