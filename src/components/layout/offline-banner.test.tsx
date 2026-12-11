import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useOffline } from "next/offline";
import { OfflineBanner } from "@/components/layout/offline-banner";

vi.mock("next/offline", () => ({
  useOffline: vi.fn(() => false),
}));

describe("OfflineBanner", () => {
  beforeEach(() => {
    vi.mocked(useOffline).mockReturnValue(false);
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);
  });

  it("stays hidden while the network is up", () => {
    const { container } = render(<OfflineBanner />);

    expect(container).toBeEmptyDOMElement();
  });

  it("announces that saved lessons still open", () => {
    vi.mocked(useOffline).mockReturnValue(true);

    render(<OfflineBanner />);

    expect(screen.getByRole("status")).toHaveTextContent(
      "You are offline. Lessons saved on this device still open.",
    );
  });

  it("stays up when the browser is offline", () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);

    render(<OfflineBanner />);

    expect(screen.getByRole("status")).toBeInTheDocument();
  });
});
