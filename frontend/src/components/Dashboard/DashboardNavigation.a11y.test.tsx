import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { getCurrentUser } from "@/services/user";
import DashboardNavigation from "./DashboardNavigation";

vi.mock("next/image", () => ({
  default: () => <img alt="Abricot" />,
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("@/services/user", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/services/user")>();
  return {
    ...actual,
    getCurrentUser: vi.fn(),
  };
});

describe("DashboardNavigation accessibility", () => {
  it("includes the visible avatar initials in its accessible name", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({
      id: "alice",
      email: "alice@example.com",
      name: "Alice Martin",
    });

    const { container } = render(<DashboardNavigation />);

    expect(
      await screen.findByRole("link", {
        name: "AM, profil de Alice Martin",
      }),
    ).toBeInTheDocument();

    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });
});
