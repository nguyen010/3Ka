import { withBasePath } from "@/lib/asset";

export function CosmicBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0A0B12]"
    >
      {/* Full-viewport fixed Hsin (Wuthering Waves) wallpaper */}
      <img
        src={withBasePath("/images/hsin-bg.webp")}
        alt=""
        decoding="async"
        fetchPriority="high"
        className="h-full w-full object-cover object-center select-none"
      />
      {/* Balanced dark scrim: keeps Hsin vividly visible while ensuring crisp white text contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(10, 11, 18, 0.42) 0%, rgba(10, 11, 18, 0.30) 45%, rgba(10, 11, 18, 0.62) 100%)",
        }}
      />
    </div>
  );
}
