import { randomUUID } from "crypto";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DeleteCommand,
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  ScanCommand,
} from "@aws-sdk/lib-dynamodb";
import type { ApplicationInput, JobApplication } from "../types";
import type { ApplicationRepository } from "./types";

/**
 * Production store: an AWS DynamoDB table with partition key "id" (string).
 * Credentials and region come from the standard AWS environment
 * (Amplify Hosting compute role, or AWS_* variables locally).
 */
export class DynamoRepository implements ApplicationRepository {
  private readonly db: DynamoDBDocumentClient;

  constructor(
    private readonly tableName: string,
    client?: DynamoDBDocumentClient,
  ) {
    this.db =
      client ??
      DynamoDBDocumentClient.from(
        new DynamoDBClient({ region: process.env.JOBS_REGION }),
        { marshallOptions: { removeUndefinedValues: true } },
      );
  }

  async list() {
    const items: JobApplication[] = [];
    let startKey: Record<string, unknown> | undefined;
    do {
      const page = await this.db.send(
        new ScanCommand({
          TableName: this.tableName,
          ExclusiveStartKey: startKey,
        }),
      );
      items.push(...((page.Items ?? []) as JobApplication[]));
      startKey = page.LastEvaluatedKey;
    } while (startKey);
    return items;
  }

  async get(id: string) {
    const res = await this.db.send(
      new GetCommand({ TableName: this.tableName, Key: { id } }),
    );
    return (res.Item as JobApplication | undefined) ?? null;
  }

  async create(input: ApplicationInput) {
    const now = new Date().toISOString();
    const item: JobApplication = {
      ...input,
      id: randomUUID(),
      createdAt: now,
      updatedAt: now,
    };
    await this.db.send(
      new PutCommand({
        TableName: this.tableName,
        Item: item,
        ConditionExpression: "attribute_not_exists(id)",
      }),
    );
    return item;
  }

  async update(id: string, patch: Partial<ApplicationInput>) {
    const existing = await this.get(id);
    if (!existing) return null;
    const updated: JobApplication = {
      ...existing,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    // Optimistic concurrency: only write if nobody changed it since we read it.
    await this.db.send(
      new PutCommand({
        TableName: this.tableName,
        Item: updated,
        ConditionExpression: "updatedAt = :prev",
        ExpressionAttributeValues: { ":prev": existing.updatedAt },
      }),
    );
    return updated;
  }

  async remove(id: string) {
    const res = await this.db.send(
      new DeleteCommand({
        TableName: this.tableName,
        Key: { id },
        ReturnValues: "ALL_OLD",
      }),
    );
    return Boolean(res.Attributes);
  }
}
