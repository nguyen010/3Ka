import fs from "fs";
import path from "path";
import crypto from "crypto";
import { put } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { hasBlobStorage } from "@/lib/database/catalog-overrides";

const ALLOWED_MIME: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const MAX_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền tải ảnh lên." }, { status: 403 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Không tìm thấy tệp tải lên." }, { status: 400 });
    }

    const ext = ALLOWED_MIME[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Chỉ chấp nhận định dạng ảnh PNG, JPG, WEBP hoặc GIF." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Kích thước ảnh vượt quá giới hạn 5MB." },
        { status: 400 }
      );
    }

    const safeName = `3kgame-${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    if (hasBlobStorage()) {
      const blob = await put(`3knapgame/uploads/${safeName}`, buffer, {
        access: "public",
        contentType: file.type,
        addRandomSuffix: false,
      });
      return NextResponse.json({ url: blob.url }, { status: 201 });
    }

    if (process.env.VERCEL === "1") {
      return NextResponse.json(
        { error: "Chưa kết nối Vercel Blob để lưu ảnh tải lên." },
        { status: 503 }
      );
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const fullPath = path.join(uploadsDir, safeName);
    fs.writeFileSync(fullPath, buffer);

    return NextResponse.json({ url: `/uploads/${safeName}` }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Lỗi tải ảnh lên máy chủ." }, { status: 500 });
  }
}
