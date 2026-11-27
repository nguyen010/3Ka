import { NextRequest, NextResponse } from "next/server";
import { sanitizeText } from "@/lib/auth/crypto";
import { requireAdmin } from "@/lib/auth/session";
import { getDb, recordAuditLog, saveDb } from "@/lib/database/store";

export async function PUT(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền quản trị." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const db = getDb();
    const s = db.settings;

    const textFields = [
      "heroTitle",
      "heroTagline",
      "heroDescription",
      "heroBannerUrl",
      "ownerName",
      "ownerSubtitle",
      "ownerAvatarUrl",
      "ownerDescription",
      "ownerAdditionalService",
      "ownerSupportMessage",
      "donationTitle",
      "donationDescription",
      "donationButtonLabel",
      "donationButtonUrl",
      "donationQrUrl",
      "donationQrLabel",
      "footerDescription",
      "supportHours",
      "announcementText",
    ] as const;

    for (const field of textFields) {
      if (typeof body[field] === "string" && body[field].trim()) {
        s[field] = sanitizeText(body[field]);
      }
    }

    if (Array.isArray(body.socialLinks)) {
      s.socialLinks = body.socialLinks.map((item: { id: string; platform: string; label: string; url: string; isActive: boolean; sortOrder: number }, idx: number) => ({
        id: item.id || `soc_${idx}`,
        platform: item.platform as typeof s.socialLinks[number]["platform"],
        label: sanitizeText(String(item.label || "")),
        url: String(item.url || "").trim(),
        isActive: Boolean(item.isActive),
        sortOrder: idx + 1,
      }));
    }

    if (Array.isArray(body.paymentMethods)) {
      s.paymentMethods = body.paymentMethods;
    }

    if (body.bankInfo && typeof body.bankInfo === "object") {
      s.bankInfo = {
        bankName: sanitizeText(String(body.bankInfo.bankName || s.bankInfo.bankName)),
        accountNumber: sanitizeText(String(body.bankInfo.accountNumber || s.bankInfo.accountNumber)),
        accountHolder: sanitizeText(String(body.bankInfo.accountHolder || s.bankInfo.accountHolder)),
        branch: sanitizeText(String(body.bankInfo.branch || s.bankInfo.branch)),
        transferNotePrefix: sanitizeText(String(body.bankInfo.transferNotePrefix || s.bankInfo.transferNotePrefix)),
      };
    }

    recordAuditLog(db, {
      actorId: admin.id,
      actorName: admin.fullName,
      action: "SITE_SETTINGS_UPDATED",
      entityType: "SiteSettings",
      entityId: "default",
      details: { updatedKeys: Object.keys(body) },
    });

    saveDb(db);
    return NextResponse.json({ settings: db.settings });
  } catch {
    return NextResponse.json({ error: "Không thể lưu cài đặt." }, { status: 500 });
  }
}
