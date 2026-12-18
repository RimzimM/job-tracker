import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { JobTracker } from "../JobTracker";
import { makeApplication } from "@/test/fixtures";
import type { JobApplication } from "@/lib/types";

function jsonResponse(body: unknown, status = 200) {
  return Promise.resolve({
    ok: status < 400,
    status,
    json: () => Promise.resolve(body),
  } as Response);
}

describe("JobTracker", () => {
  let data: JobApplication[];

  beforeEach(() => {
    data = [
      makeApplication({ company: "Northwind", status: "Interviewing" }),
      makeApplication({ company: "Maple", status: "Applied" }),
      makeApplication({ company: "Lumen", status: "Wishlist", appliedOn: "" }),
    ];
    global.fetch = jest.fn((url: RequestInfo | URL, init?: RequestInit) => {
      const method = init?.method ?? "GET";
      if (method === "GET") return jsonResponse(data);
      if (method === "POST") {
        const body = JSON.parse(String(init?.body));
        return jsonResponse({ ...makeApplication(), ...body }, 201);
      }
      if (method === "PATCH") {
        const id = String(url).split("/").pop();
        const existing = data.find((a) => a.id === id)!;
        return jsonResponse({ ...existing, ...JSON.parse(String(init?.body)) });
      }
      return jsonResponse(undefined, 204);
    }) as jest.Mock;
  });

  it("loads applications and shows summary stats", async () => {
    render(<JobTracker />);
    expect(await screen.findByText("Northwind")).toBeInTheDocument();
    expect(screen.getByText("Showing 3 of 3")).toBeInTheDocument();

    const sent = screen.getByText("Applications sent").parentElement!;
    expect(within(sent).getByText("2")).toBeInTheDocument();
  });

  it("filters by status", async () => {
    render(<JobTracker />);
    await screen.findByText("Northwind");

    await userEvent.click(screen.getByRole("button", { name: /^Wishlist/ }));

    expect(screen.getByRole("button", { name: /^Wishlist/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Lumen")).toBeInTheDocument();
    expect(screen.queryByText("Northwind")).not.toBeInTheDocument();
  });

  it("adds an application through the form and announces it", async () => {
    render(<JobTracker />);
    await screen.findByText("Northwind");

    await userEvent.click(screen.getByRole("button", { name: "Add application" }));
    const dialog = screen.getByRole("dialog");
    await userEvent.type(within(dialog).getByLabelText(/company/i), "Cedar Analytics");
    await userEvent.type(within(dialog).getByLabelText(/role/i), "React Developer");
    await userEvent.click(within(dialog).getByRole("button", { name: "Add application" }));

    expect(await screen.findByText("Cedar Analytics")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Added Cedar Analytics, React Developer.");
  });

  it("sets today's date when a wishlist job moves to Applied", async () => {
    render(<JobTracker />);
    await screen.findByText("Lumen");

    await userEvent.selectOptions(
      screen.getByLabelText("Status for Lumen, Frontend Developer"),
      "Applied",
    );

    await waitFor(() => {
      const patch = (global.fetch as jest.Mock).mock.calls.find(
        ([, init]) => init?.method === "PATCH",
      );
      expect(JSON.parse(patch[1].body)).toEqual({
        status: "Applied",
        appliedOn: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      });
    });
  });

  it("shows an error with a retry when loading fails", async () => {
    (global.fetch as jest.Mock).mockImplementationOnce(() =>
      jsonResponse({ error: "Server unavailable" }, 500),
    );
    render(<JobTracker />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Server unavailable");

    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Northwind")).toBeInTheDocument();
  });
});
