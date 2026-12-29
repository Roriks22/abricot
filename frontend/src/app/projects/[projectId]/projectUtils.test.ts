import { describe, expect, it } from "vitest";
import { getInitials, sortTasks } from "./projectUtils";
import type { Task } from "@/types/task";

const task = (overrides: Partial<Task>): Task =>
  ({
    id: "task",
    title: "Tâche",
    description: null,
    status: "TODO",
    priority: "MEDIUM",
    dueDate: null,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    projectId: "project",
    creatorId: "user",
    creator: { id: "user", email: "user@example.com", name: "Romain" },
    project: { id: "project", name: "Abricot" },
    assignees: [],
    comments: [],
    ...overrides,
  }) as Task;

describe("project task utilities", () => {
  it("sorts urgent tasks before other priorities", () => {
    const sorted = sortTasks([
      task({ id: "medium", priority: "MEDIUM" }),
      task({ id: "urgent", priority: "URGENT" }),
      task({ id: "low", priority: "LOW" }),
    ]);

    expect(sorted.map((item) => item.id)).toEqual([
      "urgent",
      "medium",
      "low",
    ]);
  });

  it("puts tasks without a due date at the end", () => {
    const sorted = sortTasks([
      task({ id: "undated", priority: "HIGH", dueDate: null }),
      task({
        id: "dated",
        priority: "HIGH",
        dueDate: "2026-12-30T12:00:00.000Z",
      }),
    ]);

    expect(sorted.map((item) => item.id)).toEqual(["dated", "undated"]);
  });

  it("generates initials with an email fallback", () => {
    expect(getInitials("Romain Jacquesson", "r@example.com")).toBe("RJ");
    expect(getInitials(null, "romain@example.com")).toBe("R");
  });
});
