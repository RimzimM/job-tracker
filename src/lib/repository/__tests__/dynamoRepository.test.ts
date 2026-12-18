/**
 * @jest-environment node
 */
import {
  DeleteCommand,
  GetCommand,
  PutCommand,
  ScanCommand,
  type DynamoDBDocumentClient,
} from "@aws-sdk/lib-dynamodb";
import { DynamoRepository } from "../dynamoRepository";
import { makeApplication } from "@/test/fixtures";

function setup() {
  const send = jest.fn();
  const client = { send } as unknown as DynamoDBDocumentClient;
  return { send, repo: new DynamoRepository("jobs", client) };
}

describe("DynamoRepository", () => {
  it("pages through a scan until there are no more keys", async () => {
    const { send, repo } = setup();
    const a = makeApplication();
    const b = makeApplication();
    send
      .mockResolvedValueOnce({ Items: [a], LastEvaluatedKey: { id: a.id } })
      .mockResolvedValueOnce({ Items: [b] });

    expect(await repo.list()).toEqual([a, b]);
    expect(send).toHaveBeenCalledTimes(2);
    expect(send.mock.calls[1][0]).toBeInstanceOf(ScanCommand);
    expect(send.mock.calls[1][0].input.ExclusiveStartKey).toEqual({ id: a.id });
  });

  it("creates with a condition so ids are never overwritten", async () => {
    const { send, repo } = setup();
    send.mockResolvedValue({});
    const { id, createdAt, updatedAt, ...input } = makeApplication();
    void id; void createdAt; void updatedAt;

    const created = await repo.create(input);

    const cmd = send.mock.calls[0][0];
    expect(cmd).toBeInstanceOf(PutCommand);
    expect(cmd.input.ConditionExpression).toBe("attribute_not_exists(id)");
    expect(cmd.input.Item).toEqual(created);
  });

  it("updates with optimistic concurrency on updatedAt", async () => {
    const { send, repo } = setup();
    const existing = makeApplication();
    send.mockResolvedValueOnce({ Item: existing }).mockResolvedValueOnce({});

    const updated = await repo.update(existing.id, { status: "Offer" });

    expect(send.mock.calls[0][0]).toBeInstanceOf(GetCommand);
    const put = send.mock.calls[1][0];
    expect(put.input.ExpressionAttributeValues).toEqual({ ":prev": existing.updatedAt });
    expect(updated?.status).toBe("Offer");
  });

  it("returns null when updating a missing item", async () => {
    const { send, repo } = setup();
    send.mockResolvedValueOnce({});
    expect(await repo.update("missing", { status: "Offer" })).toBeNull();
  });

  it("reports whether a delete removed anything", async () => {
    const { send, repo } = setup();
    send.mockResolvedValueOnce({ Attributes: { id: "x" } }).mockResolvedValueOnce({});
    expect(await repo.remove("x")).toBe(true);
    expect(await repo.remove("y")).toBe(false);
    expect(send.mock.calls[0][0]).toBeInstanceOf(DeleteCommand);
  });
});
