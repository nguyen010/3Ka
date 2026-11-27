import { NextRequest, NextResponse } from "next/server";
import { verifyPassword } from "@/lib/auth/crypto";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { setSessionCookie } from "@/lib/auth/session";
import { getDb, toPublicUser } from "@/lib/database/store";
import { loginSchema } from "@/lib/validation/schemas";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`login:${ip}`, 25, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Quá nhiều lần thử đăng nhập. Vui lòng thử lại sau ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Thông tin đăng nhập không hợp lệ." },
        { status: 400 }
      );
    }

    const db = getDb();
    const ident = parsed.data.identifier.toLowerCase();
    const user = db.users.find(
      (u) =>
        u.isActive &&
        (u.email.toLowerCase() === ident || u.username.toLowerCase() === ident)
    );

    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Sai email/tên đăng nhập hoặc mật khẩu." },
        { status: 401 }
      );
    }

    await setSessionCookie(user);
    return NextResponse.json({ user: toPublicUser(user) });
  } catch {
    return NextResponse.json(
      { error: "Lỗi xác thực đăng nhập." },
      { status: 500 }
    );
  }
}
