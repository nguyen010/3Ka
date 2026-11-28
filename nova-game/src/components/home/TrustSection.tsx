import Link from "next/link";
import {
  Zap,
  ShieldCheck,
  Headphones,
  BadgeDollarSign,
  Camera,
  ExternalLink,
} from "lucide-react";
import { CONTACT_3K } from "@/config/contact";

const PILLARS = [
  {
    icon: BadgeDollarSign,
    title: "Bảng giá minh bạch",
    description:
      "Hiển thị rõ từng gói nạp bằng VND, thêm nhiều gói vào giỏ hàng để tự động cộng tổng tiền chính xác.",
    color: "text-[#C084FC] bg-[#8B5CF6]/15 border-[#8B5CF6]/30",
  },
  {
    icon: Camera,
    title: "Chụp giỏ hàng gửi 3K",
    description:
      "Không cần đăng ký tài khoản hay thanh toán phức tạp — chỉ cần chụp màn hình giỏ hàng gửi qua Zalo / FB / Discord / TikTok.",
    color: "text-sky-300 bg-sky-500/15 border-sky-400/30",
  },
  {
    icon: Zap,
    title: "Xử lý siêu tốc",
    description:
      "Đơn nạp UID xử lý trong 1–5 phút, đơn LOGIN tối ưu 10–30 phút ngay sau khi xác nhận chuyển khoản.",
    color: "text-[#FBBF24] bg-[#FBBF24]/15 border-[#FBBF24]/30",
  },
  {
    icon: ShieldCheck,
    title: "Chính hãng · Có cấp bill",
    description:
      "Nguồn nạp chính thức, giữ nguyên ưu đãi x2 lần đầu in-game, hỗ trợ cấp hóa đơn minh bạch theo yêu cầu.",
    color: "text-[#22C55E] bg-[#22C55E]/15 border-[#22C55E]/30",
  },
  {
    icon: Headphones,
    title: "Liên hệ 1-1 trực tiếp",
    description:
      `Hỗ trợ trực tiếp bởi 3K qua Zalo ${CONTACT_3K.zaloPhone}, Facebook, Discord Server & TikTok ${CONTACT_3K.tiktokUid}.`,
    color: "text-[#EC4899] bg-[#EC4899]/15 border-[#EC4899]/30",
  },
];

export function TrustSection() {
  return (
    <section
      id="support"
      className="k3-section-perf mx-auto max-w-7xl scroll-mt-24 px-4 py-14 sm:px-6 lg:px-8"
    >
      <div
        className="k3-glass relative overflow-hidden rounded-3xl p-6 sm:p-10"
        style={{
          backgroundImage:
            "radial-gradient(480px circle at 50% 0%, rgba(139,92,246,0.16), transparent 65%), linear-gradient(155deg, rgba(25,20,52,0.95), rgba(16,13,37,0.98))",
        }}
      >
        <div className="relative text-center">
          <span className="text-xs font-bold tracking-[0.24em] text-[#C084FC] uppercase">
            ✦ Cách Đặt Nạp Tại 3Knapgame
          </span>
          <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
            Xem Giá Nhanh · Chụp Giỏ Hàng · Liên Hệ Trực Tiếp 3K
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-[#A5A0B8]">
            Website chuyên dùng để tra cứu bảng giá chuẩn và tổng hợp gói muốn
            mua — không yêu cầu đăng nhập, không thu phí trung gian.
          </p>
        </div>

        <div className="relative mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex flex-col rounded-2xl border border-white/10 bg-[#100D25] p-5 transition-colors hover:border-[#8B5CF6]/45"
              >
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl border ${item.color}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#A5A0B8]">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href={CONTACT_3K.zaloUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="k3-btn-primary inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold"
          >
            Nhắn Zalo: {CONTACT_3K.zaloPhone}
            <ExternalLink className="h-4 w-4" />
          </a>
          <a
            href={CONTACT_3K.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="k3-btn-secondary inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold"
          >
            Facebook 3K
            <ExternalLink className="h-4 w-4" />
          </a>
          <a
            href={CONTACT_3K.discordUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="k3-btn-secondary inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold"
          >
            Discord Server
            <ExternalLink className="h-4 w-4" />
          </a>
          <Link
            href="/games"
            className="k3-btn-secondary rounded-2xl px-6 py-3 text-sm font-bold"
          >
            Xem bảng giá tất cả game
          </Link>
        </div>
      </div>
    </section>
  );
}
