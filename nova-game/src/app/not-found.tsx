"use client";

import Link from "next/link";
import { Sparkles, ArrowLeft } from "lucide-react";
import { useAuthStore } from "@/hooks/useAuthStore";

export default function NotFound() {
  const language = useAuthStore((s) => s.language);
  const isEn = language === "en";

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center">
      <div className="k3-glass rounded-3xl p-10">
        <Sparkles className="mx-auto h-10 w-10 text-[#C084FC]" />
        <p className="font-tech mt-4 text-5xl font-bold k3-text-gradient">404</p>
        <h1 className="font-heading mt-3 text-xl font-semibold text-white">
          {isEn
            ? "We couldn't find the page you're looking for"
            : "Không tìm thấy hành tinh bạn đang tìm"}
        </h1>
        <p className="mt-2 text-sm font-normal leading-relaxed text-[#A5A0B8]">
          {isEn
            ? "The link may have changed or this game is no longer active."
            : "Đường dẫn có thể đã thay đổi hoặc tựa game không còn hoạt động."}
        </p>
        <Link
          href="/"
          className="k3-btn-primary mt-6 inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold"
        >
          <ArrowLeft className="h-4 w-4" />
          {isEn ? "Back to 3Knapgame home" : "Quay về trang chủ 3Knapgame"}
        </Link>
      </div>
    </div>
  );
}
