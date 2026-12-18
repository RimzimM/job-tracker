import type { FieldErrors } from "./schema";
import type { ApplicationInput, JobApplication } from "./types";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fields: FieldErrors = {},
  ) {
    super(message);
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(
      body.error ?? `Request failed (${res.status})`,
      res.status,
      body.fields,
    );
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

export const api = {
  list: () => request<JobApplication[]>("/api/applications"),
  create: (input: ApplicationInput) =>
    request<JobApplication>("/api/applications", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  update: (id: string, patch: Partial<ApplicationInput>) =>
    request<JobApplication>(`/api/applications/${id}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),
  remove: (id: string) =>
    request<void>(`/api/applications/${id}`, { method: "DELETE" }),
};
