import path from "path";
import { DynamoRepository } from "./dynamoRepository";
import { FileRepository } from "./fileRepository";
import type { ApplicationRepository } from "./types";

let repo: ApplicationRepository | undefined;

/**
 * Picks the store from the environment:
 * - JOBS_TABLE set   -> DynamoDB (used on AWS)
 * - otherwise        -> local JSON file (used in development and CI)
 */
export function getRepository(): ApplicationRepository {
  if (repo) return repo;
  const table = process.env.JOBS_TABLE;
  repo = table
    ? new DynamoRepository(table)
    : new FileRepository(
        process.env.DATA_FILE ??
          path.join(process.cwd(), ".data", "applications.json"),
      );
  return repo;
}

export type { ApplicationRepository } from "./types";

/**
 * In the public browser-storage demo with no database configured, the API
 * has nowhere durable to write (serverless file systems are read-only),
 * so it is switched off.
 */
export function apiDisabled(): boolean {
  return (
    process.env.NEXT_PUBLIC_STORAGE === "browser" && !process.env.JOBS_TABLE
  );
}
