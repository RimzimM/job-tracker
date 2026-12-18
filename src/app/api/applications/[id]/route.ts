import { NextResponse } from "next/server";
import { apiDisabled, getRepository } from "@/lib/repository";
import {
  applicationInputSchema,
  applicationPatchSchema,
  toFieldErrors,
} from "@/lib/schema";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Context) {
  if (apiDisabled()) return demoModeResponse();
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = applicationPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", fields: toFieldErrors(parsed.error) },
      { status: 400 },
    );
  }

  const repo = getRepository();
  const existing = await repo.get(id);
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Re-check the merged record so cross-field rules still hold
  // (e.g. moving out of Wishlist requires an applied date).
  const merged = applicationInputSchema.safeParse({
    ...existing,
    ...parsed.data,
  });
  if (!merged.success) {
    return NextResponse.json(
      { error: "Validation failed", fields: toFieldErrors(merged.error) },
      { status: 400 },
    );
  }

  const updated = await repo.update(id, parsed.data);
  return NextResponse.json(updated);
}

export async function DELETE(_request: Request, { params }: Context) {
  if (apiDisabled()) return demoModeResponse();
  const { id } = await params;
  const removed = await getRepository().remove(id);
  if (!removed) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return new NextResponse(null, { status: 204 });
}

function demoModeResponse() {
  return NextResponse.json(
    { error: "The API is turned off in demo mode; data is stored in the browser." },
    { status: 503 },
  );
}
