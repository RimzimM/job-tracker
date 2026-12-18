import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ApplicationForm } from "../ApplicationForm";
import { makeApplication } from "@/test/fixtures";

describe("ApplicationForm", () => {
  it("is an accessible dialog that focuses the first field", () => {
    render(<ApplicationForm onSubmit={jest.fn()} onClose={jest.fn()} />);
    expect(screen.getByRole("dialog", { name: "Add application" })).toBeInTheDocument();
    expect(screen.getByLabelText(/company/i)).toHaveFocus();
  });

  it("shows field errors and does not submit when required fields are empty", async () => {
    const onSubmit = jest.fn();
    render(<ApplicationForm onSubmit={onSubmit} onClose={jest.fn()} />);

    await userEvent.click(screen.getByRole("button", { name: "Add application" }));

    expect(onSubmit).not.toHaveBeenCalled();
    const company = screen.getByLabelText(/company/i);
    expect(company).toHaveAttribute("aria-invalid", "true");
    expect(company).toHaveAccessibleDescription("Company is required");
    expect(company).toHaveFocus();
  });

  it("submits trimmed values and closes", async () => {
    const onSubmit = jest.fn().mockResolvedValue(undefined);
    const onClose = jest.fn();
    render(<ApplicationForm onSubmit={onSubmit} onClose={onClose} />);

    await userEvent.type(screen.getByLabelText(/company/i), "  Northwind ");
    await userEvent.type(screen.getByLabelText(/role/i), "Frontend Developer");
    await userEvent.click(screen.getByRole("button", { name: "Add application" }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        company: "Northwind",
        role: "Frontend Developer",
        status: "Applied",
      }),
    );
    expect(onClose).toHaveBeenCalled();
  });

  it("pre-fills values when editing", () => {
    const item = makeApplication({ company: "Pacific Fintech", status: "Offer" });
    render(<ApplicationForm initial={item} onSubmit={jest.fn()} onClose={jest.fn()} />);

    expect(screen.getByRole("dialog", { name: "Edit application" })).toBeInTheDocument();
    expect(screen.getByLabelText(/company/i)).toHaveValue("Pacific Fintech");
    expect(screen.getByLabelText("Status")).toHaveValue("Offer");
  });

  it("closes on Escape", async () => {
    const onClose = jest.fn();
    render(<ApplicationForm onSubmit={jest.fn()} onClose={onClose} />);
    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalled();
  });

  it("shows a server error message", async () => {
    const onSubmit = jest.fn().mockRejectedValue(new Error("Network down"));
    render(<ApplicationForm onSubmit={onSubmit} onClose={jest.fn()} />);

    await userEvent.type(screen.getByLabelText(/company/i), "Northwind");
    await userEvent.type(screen.getByLabelText(/role/i), "Dev");
    await userEvent.click(screen.getByRole("button", { name: "Add application" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Network down");
  });
});
