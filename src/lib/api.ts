import { ApiError } from "./errors";
import type { ApplicationInput, JobApplication } from "./types";
import { browserClient } from "./browserClient";

export { ApiError };

/** What the UI needs from a data source, wherever the data lives. */
export interface ApplicationsClient {
  list(): Promise<JobApplication[]>;
  create(input: ApplicationInput): Promise<JobApplication>;
  update(id: string, patch: Partial<ApplicationInput>): Promise<JobApplication>;
  remove(id: string): Promise<void>;
  /** Only the browser demo store can be reset. */
  reset?(): Promise<void>;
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

/** Talks to the Next.js API routes (file or DynamoDB storage on the server). */
export const httpClient: ApplicationsClient = {
  list: () => request<JobApplication[]>("/api/applications"),
  create: (input) =>
    request<JobApplication>("/api/applications", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  update: (id, patch) =>
    request<JobApplication>(`/api/applications/${id}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),
  remove: (id) =>
    request<void>(`/api/applications/${id}`, { method: "DELETE" }),
};

/**
 * NEXT_PUBLIC_STORAGE=browser keeps each visitor's data in their own
 * browser (used for the public demo). Anything else uses the API.
 */
export const isBrowserStorage = process.env.NEXT_PUBLIC_STORAGE === "browser";

export const api: ApplicationsClient = isBrowserStorage
  ? browserClient
  : httpClient;
