import { fireEvent, render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { getAssignedTasks } from "@/services/task";
import DashboardTasks from "./DashboardTasks";

vi.mock("@/services/task", () => ({
  getAssignedTasks: vi.fn(),
}));

describe("DashboardTasks accessibility", () => {
  it("keeps the task section named in Kanban view", async () => {
    vi.mocked(getAssignedTasks).mockResolvedValue({
      success: true,
      message: "",
      data: { tasks: [] },
    });

    const { container } = render(<DashboardTasks />);

    await screen.findByText("Aucune tâche assignée pour le moment.");
    fireEvent.click(screen.getByRole("button", { name: "Kanban" }));

    expect(
      screen.getByRole("region", { name: "Mes tâches assignées" }),
    ).toBeInTheDocument();

    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });
});
