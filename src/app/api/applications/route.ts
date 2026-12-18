import { NextResponse } from "next/server";
import { apiDisabled, getRepository } from "@/lib/repository";
import { applicationInputSchema, toFieldErrors } from "@/lib/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  if (apiDisabled()) return demoModeResponse();
  const items = await getRepository().list();
  items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return NextResponse.json(items);
}

export async function POST(request: Request) {
  if (apiDisabled()) return demoModeResponse();
  const body = await request.json().catch(() => null);
  const parsed = applicationInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", fields: toFieldErrors(parsed.error) },
      { status: 400 },
    );
  }
  const created = await getRepository().create(parsed.data);
  return NextResponse.json(created, { status: 201 });
}

function demoModeResponse() {
  return NextResponse.json(
    { error: "The API is turned off in demo mode; data is stored in the browser." },
    { status: 503 },
  );
}
