import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { axe } from "jest-axe";
import AuthPage from "./AuthPage";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
}));

vi.mock("next/image", () => ({
  default: (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
    <img {...props} />
  ),
}));

describe("AuthPage accessibility", () => {
  it("has no automatically detectable WCAG violations", async () => {
    const { container } = render(<AuthPage />);
    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });
});
