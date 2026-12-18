import { NextResponse } from "next/server";
import { getRepository } from "@/lib/repository";
import { applicationInputSchema, toFieldErrors } from "@/lib/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  const items = await getRepository().list();
  items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return NextResponse.json(items);
}

export async function POST(request: Request) {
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
