"use client";

import { AlertTriangle } from "lucide-react";
import { CONTACT_3K } from "@/config/contact";
import { useAuthStore } from "@/hooks/useAuthStore";

interface PriceNoticeBannerProps {
  compact?: boolean;
  className?: string;
}

export function PriceNoticeBanner({
  compact = false,
  className = "",
}: PriceNoticeBannerProps) {
  const language = useAuthStore((s) => s.language);
  const isEn = language === "en";

  return (
    <div
      role="note"
      aria-label={isEn ? "Important notice about top-up prices" : "Lưu ý về giá nạp"}
      className={`rounded-2xl border border-amber-400/55 bg-[#151218]/90 text-amber-100 shadow-lg ${
        compact ? "px-3.5 py-3" : "px-4 py-3.5 sm:px-5 sm:py-4"
      } ${className}`}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300">
          <AlertTriangle className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1 leading-relaxed">
          <p
            className={`font-heading font-semibold text-amber-300 ${
              compact ? "text-xs sm:text-[13px]" : "text-sm"
            }`}
          >
            {isEn
              ? "Important notice about top-up prices:"
              : "Lưu ý quan trọng về giá nạp:"}
          </p>
          <p
            className={`mt-0.5 font-normal text-amber-50/90 ${
              compact ? "text-xs" : "text-xs sm:text-sm"
            }`}
          >
            {isEn ? (
              <>
                Top-up prices may change over time if 3K hasn&apos;t had a chance to
                update them yet. Please{" "}
                <strong className="font-semibold text-amber-200 underline decoration-amber-300/60 underline-offset-2">
                  message us directly to confirm the latest price
                </strong>{" "}
                via{" "}
                <a
                  href={CONTACT_3K.zaloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-sky-300 hover:underline"
                >
                  Zalo {CONTACT_3K.zaloPhone}
                </a>
                ,{" "}
                <a
                  href={CONTACT_3K.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-sky-300 hover:underline"
                >
                  Facebook
                </a>
                ,{" "}
                <a
                  href={CONTACT_3K.discordUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-indigo-300 hover:underline"
                >
                  Discord
                </a>{" "}
                or{" "}
                <a
                  href={CONTACT_3K.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-pink-300 hover:underline"
                >
                  TikTok {CONTACT_3K.tiktokUid}
                </a>{" "}
                before transferring!
              </>
            ) : (
              <>
                Giá nạp có thể thay đổi theo thời gian do 3K chưa kịp chỉnh sửa
                hoặc giá chưa cập nhật kịp. Mọi người vui lòng{" "}
                <strong className="font-semibold text-amber-200 underline decoration-amber-300/60 underline-offset-2">
                  nhắn tin liên hệ trực tiếp để xác nhận lại giá
                </strong>{" "}
                qua{" "}
                <a
                  href={CONTACT_3K.zaloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-sky-300 hover:underline"
                >
                  Zalo {CONTACT_3K.zaloPhone}
                </a>
                ,{" "}
                <a
                  href={CONTACT_3K.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-sky-300 hover:underline"
                >
                  Facebook
                </a>
                ,{" "}
                <a
                  href={CONTACT_3K.discordUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-indigo-300 hover:underline"
                >
                  Discord
                </a>{" "}
                hoặc{" "}
                <a
                  href={CONTACT_3K.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-pink-300 hover:underline"
                >
                  TikTok {CONTACT_3K.tiktokUid}
                </a>{" "}
                trước khi chuyển khoản nhé!
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
