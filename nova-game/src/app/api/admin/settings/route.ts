import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import { sanitizeText } from "@/lib/auth/crypto";
import { requireAdmin } from "@/lib/auth/session";
import {
  isPersistentStorageReady,
  mutateCatalogOverrides,
} from "@/lib/database/store";
import type { SiteSettings } from "@/types";

export async function PUT(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền quản trị." }, { status: 403 });
  }

  try {
    const body = await req.json();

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

    const patch: Partial<SiteSettings> = {};
    for (const field of textFields) {
      if (typeof body[field] === "string" && body[field].trim()) {
        patch[field] = sanitizeText(body[field]);
      }
    }

    if (Array.isArray(body.socialLinks)) {
      patch.socialLinks = body.socialLinks.map(
        (
          item: {
            id: string;
            platform: string;
            label: string;
            url: string;
            isActive: boolean;
            sortOrder: number;
          },
          idx: number
        ) => ({
          id: item.id || `soc_${idx}`,
          platform:
            item.platform as SiteSettings["socialLinks"][number]["platform"],
          label: sanitizeText(String(item.label || "")),
          url: String(item.url || "").trim(),
          isActive: Boolean(item.isActive),
          sortOrder: idx + 1,
        })
      );
    }

    if (Array.isArray(body.paymentMethods)) {
      patch.paymentMethods = body.paymentMethods;
    }

    const nextDb = await mutateCatalogOverrides((ov, currentDb) => {
      if (body.bankInfo && typeof body.bankInfo === "object") {
        patch.bankInfo = {
          bankName: sanitizeText(
            String(body.bankInfo.bankName || currentDb.settings.bankInfo.bankName)
          ),
          accountNumber: sanitizeText(
            String(
              body.bankInfo.accountNumber ||
                currentDb.settings.bankInfo.accountNumber
            )
          ),
          accountHolder: sanitizeText(
            String(
              body.bankInfo.accountHolder ||
                currentDb.settings.bankInfo.accountHolder
            )
          ),
          branch: sanitizeText(
            String(body.bankInfo.branch || currentDb.settings.bankInfo.branch)
          ),
          transferNotePrefix: sanitizeText(
            String(
              body.bankInfo.transferNotePrefix ||
                currentDb.settings.bankInfo.transferNotePrefix
            )
          ),
        };
      }

      ov.updatedSettings = {
        ...(ov.updatedSettings || {}),
        ...patch,
      };
    });

    revalidatePath("/");
    revalidatePath("/cay-thue");
    return NextResponse.json({
      settings: nextDb.settings,
      persistentStorage: isPersistentStorageReady(),
    });
  } catch {
    return NextResponse.json({ error: "Không thể lưu cài đặt." }, { status: 500 });
  }
}
