import { NextRequest, NextResponse } from "next/server";
import { hashPassword, sanitizeText } from "@/lib/auth/crypto";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { setSessionCookie } from "@/lib/auth/session";
import { generateId, getDb, saveDb, toPublicUser } from "@/lib/database/store";
import { registerSchema } from "@/lib/validation/schemas";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`register:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Quá nhiều yêu cầu. Vui lòng thử lại sau ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu đăng ký không hợp lệ." },
        { status: 400 }
      );
    }

    const db = getDb();
    const emailLower = parsed.data.email.toLowerCase();
    const usernameLower = parsed.data.username.toLowerCase();

    if (db.users.some((u) => u.email.toLowerCase() === emailLower)) {
      return NextResponse.json(
        { error: "Email này đã được đăng ký." },
        { status: 409 }
      );
    }
    if (db.users.some((u) => u.username.toLowerCase() === usernameLower)) {
      return NextResponse.json(
        { error: "Tên đăng nhập này đã có người sử dụng." },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    const newUser = {
      id: generateId("usr"),
      email: emailLower,
      username: sanitizeText(parsed.data.username),
      fullName: sanitizeText(parsed.data.fullName),
      avatarUrl: "/images/owner-badge.png",
      phone: parsed.data.phone ? sanitizeText(parsed.data.phone) : "",
      walletBalance: 0,
      role: "CUSTOMER" as const,
      passwordHash: hashPassword(parsed.data.password),
      isActive: true,
      createdAt: now,
    };

    db.users.push(newUser);
    db.notifications.unshift({
      id: generateId("notif"),
      userId: newUser.id,
      title: "Đăng ký tài khoản 3KNapGame thành công!",
      message: "Chào mừng bạn gia nhập vũ trụ 3KNapGame. Dùng mã 3KGAME5 để giảm 5% cho đơn nạp đầu tiên.",
      type: "SYSTEM",
      isRead: false,
      createdAt: now,
    });
    saveDb(db);

    await setSessionCookie(newUser);
    return NextResponse.json({ user: toPublicUser(newUser) }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Không thể đăng ký tài khoản lúc này." },
      { status: 500 }
    );
  }
}
