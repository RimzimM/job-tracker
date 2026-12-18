import type { ApplicationsClient } from "./api";
import { ApiError } from "./errors";
import { sampleApplications } from "./sampleData";
import {
  applicationInputSchema,
  applicationPatchSchema,
  toFieldErrors,
} from "./schema";
import type { JobApplication } from "./types";

export const STORAGE_KEY = "job-tracker:applications";

function read(): JobApplication[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as JobApplication[];
  } catch {
    // Corrupt or blocked storage: fall through to fresh sample data.
  }
  const seeded = sampleApplications();
  write(seeded);
  return seeded;
}

function write(items: JobApplication[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Storage full or disabled (e.g. some private modes): keep working in memory.
  }
}

/**
 * Browser-only store for the public demo. Applies the same validation
 * rules as the API so both modes behave identically.
 */
export const browserClient: ApplicationsClient = {
  async list() {
    return [...read()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async create(input) {
    const parsed = applicationInputSchema.safeParse(input);
    if (!parsed.success) {
      throw new ApiError("Validation failed", 400, toFieldErrors(parsed.error));
    }
    const now = new Date().toISOString();
    const created: JobApplication = {
      ...parsed.data,
      id: globalThis.crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    };
    write([created, ...read()]);
    return created;
  },

  async update(id, patch) {
    const items = read();
    const index = items.findIndex((a) => a.id === id);
    if (index === -1) throw new ApiError("Not found", 404);

    const parsedPatch = applicationPatchSchema.safeParse(patch);
    if (!parsedPatch.success) {
      throw new ApiError("Validation failed", 400, toFieldErrors(parsedPatch.error));
    }
    const merged = applicationInputSchema.safeParse({
      ...items[index],
      ...parsedPatch.data,
    });
    if (!merged.success) {
      throw new ApiError("Validation failed", 400, toFieldErrors(merged.error));
    }

    const updated: JobApplication = {
      ...items[index],
      ...parsedPatch.data,
      updatedAt: new Date().toISOString(),
    };
    items[index] = updated;
    write(items);
    return updated;
  },

  async remove(id) {
    const items = read();
    const next = items.filter((a) => a.id !== id);
    if (next.length === items.length) throw new ApiError("Not found", 404);
    write(next);
  },

  async reset() {
    write(sampleApplications());
  },
};
