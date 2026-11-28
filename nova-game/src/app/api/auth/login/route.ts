import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { verifyPassword } from "@/lib/auth/crypto";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { setSessionCookie } from "@/lib/auth/session";
import { getDb, toPublicUser } from "@/lib/database/store";
import { loginSchema } from "@/lib/validation/schemas";

function safeSecretEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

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
    const ident = parsed.data.identifier.trim().toLowerCase();
    const envAdminPass = process.env.ADMIN_PASSWORD?.trim();
    const envAdminUser = (process.env.ADMIN_USERNAME || "admin3k").trim().toLowerCase();
    const envAdminEmail = (process.env.ADMIN_EMAIL || "admin@3kgame.vn").trim().toLowerCase();

    // When ADMIN_PASSWORD env var is set (e.g. on Vercel), enforce it strictly for Admin login
    if (envAdminPass) {
      const matchesAdminIdent = ident === envAdminUser || ident === envAdminEmail;
      if (matchesAdminIdent) {
        if (!safeSecretEqual(parsed.data.password, envAdminPass)) {
          return NextResponse.json(
            { error: "Sai tên đăng nhập hoặc mật khẩu." },
            { status: 401 }
          );
        }
        const adminRecord =
          db.users.find((u) => u.role === "ADMIN" && u.isActive) ?? db.users[0];
        if (!adminRecord) {
          return NextResponse.json(
            { error: "Chưa cấu hình tài khoản quản trị." },
            { status: 500 }
          );
        }
        await setSessionCookie(adminRecord);
        return NextResponse.json({ user: toPublicUser(adminRecord) });
      }
    }

    const user = db.users.find(
      (u) =>
        u.isActive &&
        (u.email.toLowerCase() === ident || u.username.toLowerCase() === ident)
    );

    if (!user || (envAdminPass && user.role === "ADMIN")) {
      return NextResponse.json(
        { error: "Sai tên đăng nhập hoặc mật khẩu." },
        { status: 401 }
      );
    }

    if (!verifyPassword(parsed.data.password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Sai tên đăng nhập hoặc mật khẩu." },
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
