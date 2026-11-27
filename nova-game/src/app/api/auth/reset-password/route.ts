import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth/crypto";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { getDb, saveDb } from "@/lib/database/store";
import { forgotPasswordSchema, resetPasswordSchema } from "@/lib/validation/schemas";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`reset:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Quá nhiều yêu cầu khôi phục mật khẩu." },
      { status: 429 }
    );
  }

  const body = await req.json();

  // Step 2: Reset with token
  if (body.token && body.newPassword) {
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu không hợp lệ." },
        { status: 400 }
      );
    }

    const db = getDb();
    const user = db.users.find(
      (u) =>
        u.resetToken === parsed.data.token &&
        u.resetExpires &&
        new Date(u.resetExpires).getTime() > Date.now()
    );
    if (!user) {
      return NextResponse.json(
        { error: "Mã khôi phục không hợp lệ hoặc đã hết hạn." },
        { status: 400 }
      );
    }

    user.passwordHash = hashPassword(parsed.data.newPassword);
    user.resetToken = null;
    user.resetExpires = null;
    saveDb(db);

    return NextResponse.json({
      message: "Đặt lại mật khẩu thành công! Bạn có thể đăng nhập ngay.",
    });
  }

  // Step 1: Request token
  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Email không hợp lệ." },
      { status: 400 }
    );
  }

  const db = getDb();
  const user = db.users.find(
    (u) => u.email.toLowerCase() === parsed.data.email.toLowerCase()
  );

  if (!user) {
    return NextResponse.json({
      message:
        "Nếu email tồn tại trong hệ thống, mã khôi phục đã được khởi tạo.",
    });
  }

  const token = `3KGAME-RST-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
  user.resetToken = token;
  user.resetExpires = new Date(Date.now() + 15 * 60_000).toISOString();
  saveDb(db);

  return NextResponse.json({
    message:
      "Đã tạo mã khôi phục mật khẩu (Chế độ Demo cục bộ chưa kết nối SMTP email).",
    demoResetToken: token,
  });
}
