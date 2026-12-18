import type { ApplicationInput, JobApplication } from "../types";

/**
 * Storage contract. The API routes only talk to this interface,
 * so the backing store (local JSON file or DynamoDB) can be swapped
 * with an environment variable.
 */
export interface ApplicationRepository {
  list(): Promise<JobApplication[]>;
  get(id: string): Promise<JobApplication | null>;
  create(input: ApplicationInput): Promise<JobApplication>;
  update(
    id: string,
    patch: Partial<ApplicationInput>,
  ): Promise<JobApplication | null>;
  remove(id: string): Promise<boolean>;
}
