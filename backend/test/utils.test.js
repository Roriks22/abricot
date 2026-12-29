import test from "node:test";
import assert from "node:assert/strict";

import {
  isValidEmail,
  isValidPassword,
  validateCreateTaskData,
  validateCommentData,
} from "../src/utils/validation.js";
import { sortTasksByUrgency } from "../src/utils/sorting.js";

test("email and password validation", () => {
  assert.equal(isValidEmail("user@example.com"), true);
  assert.equal(isValidEmail("not-an-email"), false);
  assert.equal(isValidPassword("Valid123!"), true);
  assert.equal(isValidPassword("weak"), false);
});

test("task creation rejects invalid statuses and priorities", () => {
  const errors = validateCreateTaskData({
    title: "Nouvelle tâche",
    description: "Description",
    status: "UNKNOWN",
    priority: "CRITICAL",
    dueDate: "2026-12-30",
    assigneeIds: [],
  });

  assert.equal(errors.some((error) => error.field === "status"), true);
  assert.equal(errors.some((error) => error.field === "priority"), true);
});

test("comment creation requires non-empty content", () => {
  assert.equal(validateCommentData({ content: "" }).length, 1);
  assert.equal(validateCommentData({ content: "Commentaire" }).length, 0);
});

test("task sorting uses priority then due date", () => {
  const tasks = [
    { id: "low", priority: "LOW", dueDate: new Date("2026-01-01") },
    { id: "urgent-later", priority: "URGENT", dueDate: new Date("2026-02-01") },
    { id: "urgent-soon", priority: "URGENT", dueDate: new Date("2026-01-15") },
  ];

  assert.deepEqual(
    sortTasksByUrgency(tasks).map((task) => task.id),
    ["urgent-soon", "urgent-later", "low"],
  );
});
