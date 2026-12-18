import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import type { ApplicationInput, JobApplication } from "../types";
import type { ApplicationRepository } from "./types";
import { sampleApplications } from "../sampleData";

/**
 * Local development store: a JSON file on disk.
 * Seeds itself with sample data the first time it runs.
 */
export class FileRepository implements ApplicationRepository {
  constructor(private readonly filePath: string) {}

  private async readAll(): Promise<JobApplication[]> {
    try {
      const raw = await fs.readFile(this.filePath, "utf8");
      return JSON.parse(raw) as JobApplication[];
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
      const seeded = sampleApplications();
      await this.writeAll(seeded);
      return seeded;
    }
  }

  private async writeAll(items: JobApplication[]): Promise<void> {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    const tmp = `${this.filePath}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(items, null, 2), "utf8");
    await fs.rename(tmp, this.filePath);
  }

  async list() {
    return this.readAll();
  }

  async get(id: string) {
    const items = await this.readAll();
    return items.find((a) => a.id === id) ?? null;
  }

  async create(input: ApplicationInput) {
    const items = await this.readAll();
    const now = new Date().toISOString();
    const created: JobApplication = {
      ...input,
      id: randomUUID(),
      createdAt: now,
      updatedAt: now,
    };
    await this.writeAll([created, ...items]);
    return created;
  }

  async update(id: string, patch: Partial<ApplicationInput>) {
    const items = await this.readAll();
    const index = items.findIndex((a) => a.id === id);
    if (index === -1) return null;
    const updated: JobApplication = {
      ...items[index],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    items[index] = updated;
    await this.writeAll(items);
    return updated;
  }

  async remove(id: string) {
    const items = await this.readAll();
    const next = items.filter((a) => a.id !== id);
    if (next.length === items.length) return false;
    await this.writeAll(next);
    return true;
  }
}
