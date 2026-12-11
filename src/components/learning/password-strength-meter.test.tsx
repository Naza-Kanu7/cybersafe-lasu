import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PasswordStrengthMeter } from "@/components/learning/password-strength-meter";

describe("PasswordStrengthMeter", () => {
  it("shows an empty field as nothing typed", () => {
    render(<PasswordStrengthMeter password="" />);

    const meter = screen.getByRole("meter", { name: "Strength" });
    expect(meter).toHaveAttribute("aria-valuenow", "0");
    expect(meter).toHaveAttribute("aria-valuetext", "Nothing typed");
    expect(screen.getByText("Type a passphrase to see its strength.")).toBeInTheDocument();
  });

  it("shows a long four-word passphrase as strong", () => {
    render(<PasswordStrengthMeter password="sun river market pencil" />);

    const meter = screen.getByRole("meter", { name: "Strength" });
    expect(meter).toHaveAttribute("aria-valuemin", "0");
    expect(meter).toHaveAttribute("aria-valuemax", "4");
    expect(meter).toHaveAttribute("aria-valuenow", "4");
    expect(meter).toHaveAttribute("aria-valuetext", "Strong");
    expect(screen.getByText("Strong")).toBeInTheDocument();
  });

  it("shows an easy guess as weak", () => {
    render(<PasswordStrengthMeter password="Lasu@123" />);

    expect(screen.getByRole("meter", { name: "Strength" })).toHaveAttribute("aria-valuenow", "1");
    expect(screen.getByText("Weak")).toBeInTheDocument();
    expect(screen.getByText(/easy to guess/i)).toBeInTheDocument();
  });
});
