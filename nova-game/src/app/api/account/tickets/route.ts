import { NextRequest, NextResponse } from "next/server";
import { sanitizeText } from "@/lib/auth/crypto";
import { getCurrentUserRecord } from "@/lib/auth/session";
import { generateId, getDb, saveDb } from "@/lib/database/store";
import { supportTicketSchema } from "@/lib/validation/schemas";

export async function GET() {
  const user = await getCurrentUserRecord();
  if (!user) {
    return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 });
  }
  const db = getDb();
  const tickets =
    user.role === "ADMIN"
      ? db.tickets
      : db.tickets.filter((t) => t.userId === user.id);
  return NextResponse.json({ tickets });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUserRecord();
  if (!user) {
    return NextResponse.json({ error: "Vui lòng đăng nhập để gửi yêu cầu hỗ trợ." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = supportTicketSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Nội dung ticket chưa hợp lệ." },
        { status: 400 }
      );
    }

    const db = getDb();
    const now = new Date().toISOString();
    const ticket = {
      id: generateId("tkt"),
      ticketCode: `SUP-${new Date().getFullYear()}-${String(db.tickets.length + 1).padStart(3, "0")}`,
      userId: user.id,
      userEmail: user.email,
      orderCode: parsed.data.orderCode ? sanitizeText(parsed.data.orderCode) : undefined,
      subject: sanitizeText(parsed.data.subject),
      message: sanitizeText(parsed.data.message),
      status: "OPEN" as const,
      createdAt: now,
      updatedAt: now,
    };

    db.tickets.unshift(ticket);
    saveDb(db);
    return NextResponse.json({ ticket }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Không thể tạo ticket hỗ trợ." }, { status: 500 });
  }
}
