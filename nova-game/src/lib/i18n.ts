import type { Game } from "@/types";

export type Language = "vi" | "en";

const GAME_NAME_EN: Record<string, string> = {
  "thien-tinh-ky-vuc": "Miliastra Wonderland (LOGIN)",
  "zenless-zone-zero": "Zenless Zone Zero (Standard LOGIN)",
  "zenless-zone-zero-steam": "Zenless Zone Zero (Steam LOGIN)",
  "dau-la-dai-luc-the-gioi-san-hon": "Soul Land: Hunter World (LOGIN)",
  "honor-of-kings": "Honor Of Kings - Global (UID)",
};

const GAME_SUBTITLE_EN: Record<string, string> = {
  "genshin-impact": "HoYoverse · Official LOGIN Top-Up",
  "thien-tinh-ky-vuc": "Genshin Impact · Miliastra Wonderland",
  "honkai-star-rail": "HoYoverse · Oneiric Shards",
  "zenless-zone-zero-steam": "HoYoverse · Steam LOGIN Channel",
  "zenless-zone-zero": "HoYoverse · New Eridu Monochrome",
  "petit-planet": "HoYoverse · Starberries & Monthly Pass",
  "silver-palace": "Elementa · Philosopher's Stone & Battle Pass",
  aniimo: "Official LOGIN Top-Up · Fast Delivery",
  "wuthering-waves": "Kuro Games · Official LOGIN Top-Up",
  "where-winds-meet": "NetEase · Official LOGIN Top-Up",
  "arknights-endfield": "Gryphline · Official LOGIN Top-Up",
  "girls-frontline-2-exilium": "Sunborn · Credit Token LOGIN",
  "blue-archive": "Nexon · Pyroxene & Monthly Pack",
  "umamusume-pretty-derby": "Cygames · Official Carats LOGIN",
  arknights: "Yostar · Originite Prime & Monthly Card",
  "reverse-1999": "Bluepoch · Crystal Drops & Roaring Month",
  "neverness-to-everness": "Hotta Studio · Official LOGIN Top-Up",
  "sky-child-of-the-light": "thatgamecompany · Season Pass & Candles",
  "dau-la-dai-luc-the-gioi-san-hon": "Official LOGIN Top-Up · Great Value",
  "punishing-gray-raven-login": "Kuro Games · Rainbow Cards LOGIN",
  "honkai-impact-3": "HoYoverse · Instant 1s UID Top-Up",
  "punishing-gray-raven": "Kuro Games · Instant 1s Rainbow Cards UID",
  "goddess-of-victory-nikke": "Level Infinite · Official UID Top-Up",
  "identity-v": "NetEase Games · Instant 1s Echoes UID",
  "love-and-deepspace": "Infold Games · Crystals & Aurum Pass UID",
  "honor-of-kings": "Level Infinite · Instant 1s Tokens UID",
};

const GAME_SHORT_DESC_EN: Record<string, string> = {
  "genshin-impact":
    "Welkin Moon, Genesis Crystals & Battle Pass at great prices with safe delivery.",
  "thien-tinh-ky-vuc":
    "Chronicles & Epic of the Realms plus Chronal Nexus packs for Miliastra Wonderland.",
  "honkai-star-rail":
    "Express Supply Pass, Oneiric Shards & Nameless Glory with fast delivery.",
  "zenless-zone-zero-steam":
    "Inter-Knot Membership, New Eridu Fund, Monochrome & Eridu Welcome Gifts via Steam LOGIN.",
  "zenless-zone-zero":
    "Inter-Knot Membership, Monochrome & New Eridu Fund for Proxies.",
  "petit-planet":
    "Star-Nurture Monthly Pass & all 6 Starberry tiers for HoYoverse's Petit Planet via official LOGIN.",
  "silver-palace":
    "Luna's Grace, Battle Pass, special boxes & all 6 Philosopher's Stone tiers for Silver Palace via official LOGIN.",
  aniimo:
    "Monthly Pass, Companion Handbook & Lumin Crystals for Aniimo via official LOGIN.",
  "wuthering-waves":
    "Lunites, Lunite Subscription, Pioneer Podcast & all shop bundles at top value.",
  "where-winds-meet":
    "Monthly Pass, Battle Pass & all 9 Echo Beads tiers for Where Winds Meet.",
  "arknights-endfield":
    "Fast official Arknights: Endfield LOGIN top-up keeping first-time x2 bonus.",
  "girls-frontline-2-exilium":
    "Safe Credit Token & Monthly Crystal Contract top-ups for GFL2: Exilium.",
  "blue-archive":
    "Great-value Pyroxene & Monthly Pack LOGIN top-ups for Sensei.",
  "umamusume-pretty-derby":
    "Official Carats & Daily Carat Pack top-ups for Umamusume: Pretty Derby.",
  arknights:
    "Safe Originite Prime & Monthly Card top-ups for Arknights Doctors.",
  "reverse-1999":
    "Roaring Month & Crystal Drops LOGIN top-ups for Reverse: 1999.",
  "neverness-to-everness":
    "Riftcrystal Mining Permit, Hunter Supplies, 6 Riftcrystal tiers & all NTE shop bundles.",
  "sky-child-of-the-light":
    "Season Pass, Candles & special packs for Sky: Children of the Light.",
  "dau-la-dai-luc-the-gioi-san-hon":
    "Fast and safe LOGIN top-up for Soul Land: Hunter World.",
  "punishing-gray-raven-login":
    "All 8 Rainbow Cards tiers (5 RC to 600 RC) via LOGIN at better rates than UID.",
  "honkai-impact-3":
    "Instant B-Chips & Monthly Card top-ups for Honkai Impact 3 using UID only.",
  "punishing-gray-raven":
    "Instant Rainbow Cards top-up via UID — no login required.",
  "goddess-of-victory-nikke":
    "Fast NIKKE Gems & 30-Day Supply top-up via Player ID.",
  "identity-v":
    "Instant Identity V Echoes top-up via User ID with immediate delivery.",
  "love-and-deepspace":
    "Aurum Pass & Crystals top-up for Love and Deepspace via Hunter ID.",
  "honor-of-kings":
    "Instant Honor of Kings Global Tokens top-up via Player UID.",
};

const CATEGORY_NAME_EN: Record<string, string> = {
  "Thẻ Tháng & Battle Pass": "Monthly Pass & Battle Pass",
  "Lunites (x2 Lần Đầu)": "Lunites (x2 First-Time)",
  "Gói Shop & Tiếp Tế": "Shop & Supply Bundles",
  "Skin Xe, Cánh & Phụ Kiện": "Bike Skins, Wings & Accessories",
  "Không Nguyệt & Nhật Ký": "Welkin Moon & Battle Pass",
  "Đá Sáng Thế (Genesis Crystals)": "Genesis Crystals",
  "Combo & Gói Đặc Biệt": "Combos & Special Packs",
  "Kỷ Niệm & Sử Thi Kỳ Vực": "Realms Battle Pass",
  "Thời Không Tinh Thạch (Chronal Nexus)": "Chronal Nexus",
  "Combo Full Bộ": "Full Combo Pack",
  "Chứng Nhận Tiếp Tế & BP": "Express Supply Pass & BP",
  "Mộng Ước Viễn Cổ": "Oneiric Shards",
  "Gói Ưu Đãi Đặc Biệt": "Special Value Bundles",
  "Hội Viên & Quỹ New Eridu": "Inter-Knot & New Eridu Fund",
  "Monochrome (x2 Lần Đầu)": "Monochrome (x2 First-Time)",
  "Ridu Chào Đón": "Eridu Welcome Gift",
  "Thẻ Tháng & Companion Handbook": "Monthly Pass & Companion Handbook",
  "Riftcrystal (x2 Lần Đầu)": "Riftcrystal (x2 First-Time)",
  "Gói Vật Tư & Kho Vũ Khí": "Supply & Arsenal Bundles",
  "Credit Token (x2 Lần Đầu)": "Credit Tokens (x2 First-Time)",
  "Gói Pack USD": "USD Shop Packs",
  "Gói Khởi Đầu & Thẻ Ngày": "Starter & Daily Packs",
  "Carats & Pack Khác": "Carats & Other Packs",
  "Gói Package": "Value Packages",
  "Thẻ Tháng Aurum Pass": "Aurum Pass",
  "Thẻ Tháng Ươm Sao": "Star-Nurture Monthly Pass",
  "Thẻ Tháng & Thẻ Du Hành": "Monthly & Travel Passes",
  "Quả Sao (x2 Lần Đầu)": "Starberries (x2 First-Time)",
  "Gói Box & Ưu Đãi": "Special Boxes & Offers",
  "Philosopher's Stone (x2 Lần Đầu)": "Philosopher's Stone (x2 First-Time)",
  "NẠP LOGIN": "LOGIN top-up",
  "NẠP UID": "UID top-up",
  "Nạp LOGIN": "LOGIN top-up",
  "Nạp UID": "UID top-up",
};

const PRODUCT_EXACT_EN: Record<string, string> = {
  "Không Nguyệt Chúc Phúc (Welkin Moon)": "Blessing of the Welkin Moon",
  "Nhật Kí Hành Trình (BP Thường)": "Gnostic Hymn (Standard BP)",
  "Bài Ca Trân Châu (BP Nâng Cao)": "Gnostic Chorus (Premium BP)",
  "Full Bộ 6 Mốc Đá Sáng Thế": "Full 6-Tier Genesis Crystals Bundle",
  "Kỷ Niệm Kỳ Vực (Chronicles of the Realms)": "Chronicles of the Realms",
  "Sử Thi Kỳ Vực (Epic of the Realms)": "Epic of the Realms",
  "Nâng Cấp Sử Thi Kỳ Vực": "Upgrade to Epic of the Realms",
  "Full Bộ 6 Mốc Thời Không Tinh Thạch": "Full 6-Tier Chronal Nexus Bundle",
  "Chứng Nhận Tiếp Tế Đội Tàu (Express Supply Pass)": "Express Supply Pass",
  "Vinh Quang Khách Vô Danh (BP Thường)": "Nameless Glory (Standard BP)",
  "Huân Chương Khách Vô Danh (BP Nâng Cao)": "Nameless Medal (Premium BP)",
  "Phụ Kiện Tóc Thời Thượng": "Trendy Hair Accessory Pack",
  "Trợ Giúp Khai Phá": "Trailblaze Aid Bundle",
  "Vé Tàu Ưu Đãi": "Special Rail Pass Pack",
  "Ưu Đãi Vé Đặc Biệt": "Star Rail Special Pass Bundle",
  "Hội Viên Inter-Knot": "Inter-Knot Membership",
  "Ridu Chiêu Mộ - Kế Hoạch Trưởng Thành": "New Eridu Fund – Growth Plan",
  "Ridu Chiêu Mộ - Kế Hoạch Cao Cấp": "New Eridu Fund – Premium Plan",
  "Ridu Chào Đón": "Eridu Welcome Gift",
  "Lời Mời Chân Thành": "Sincere Invitation",
  "Lời Mời Yêu Thích": "Favored Invitation",
  "Lời Mời Độc Quyền": "Exclusive Invitation",
  "Lời Mời Vui Vầy": "Fantasy Invitation",
  "Monthly Pass (Thẻ Tháng Aniimo)": "Monthly Pass (Aniimo)",
  "Advanced Companion Handbook (BP Thường)": "Advanced Companion Handbook (Standard BP)",
  "Collector's Companion Handbook (BP Nâng Cao)": "Collector's Companion Handbook (Premium BP)",
  "Monthly Pass (Thẻ Tháng WWM)": "Monthly Pass (WWM)",
  "Battle Pass Thường (Elite)": "Elite Battle Pass",
  "Battle Pass Nâng Cao (Collector)": "Collector Battle Pass",
  "Thẻ Tháng Đấu La": "Soul Land Monthly Pass",
  "Thẻ Tháng Pha Lê (Monthly Card)": "Crystal Monthly Card",
  "30-Day Supply (Thẻ Tháng)": "30-Day Supply (Monthly Pass)",
  "Roaring Month (Thẻ Tháng)": "Roaring Month (Monthly Pass)",
  "Weekly Card Plus (Thẻ Tuần)": "Weekly Card Plus",
  "Monthly Card (30 Ngày)": "Monthly Card (30 Days)",
  "Aurum Pass (30 Ngày)": "Aurum Pass (30 Days)",
  "Monthly Pass (Thẻ Tháng)": "Monthly Pass",
  "Giao Thức Tuỳ Chỉnh (Battle Pass)": "Custom Protocol (Battle Pass)",
  "Đào một ít 2 Origeometry (2$)": "Small Dig – 2 Origeometry ($2)",
  "Đào một bộ 21 Origeometry (9$)": "Set Dig – 21 Origeometry ($9)",
  "Đào một đống 34 Origeometry (13$)": "Pile Dig – 34 Origeometry ($13)",
  "Đào một túi 57 Origeometry (21$)": "Bag Dig – 57 Origeometry ($21)",
  "Đào một hộp 92 Origeometry (34$)": "Box Dig – 92 Origeometry ($34)",
  "Đào một thùng 194 Origeometry (70$)": "Crate Dig – 194 Origeometry ($70)",
  "Kho Vũ Khí Tầm Nhìn Lớn": "Grand Vision Arsenal Pack",
  "Gói Vật Tư Hàng Tuần": "Weekly Supply Pack",
  "Gói Phiếu Kho Vũ Khí Giá Trị": "Value Arsenal Ticket Pack",
  "Gói Hỗ Trợ HR": "HR Support Pack",
  "Gói Vật Tư Tháng": "Monthly Supply Pack",
  "Gói Đa Năng": "Multi-Purpose Pack",
  "Gói Dòng Giao Thức": "Protocol Flow Pack",
  "Gói Chiêu Mộ Thanh Ba": "Qingbo Recruitment Pack",
  "Gói Kho Vũ Khí Giảm Giá": "Discounted Arsenal Pack",
  "Hunter's Path (BP Thường)": "Hunter's Path (Standard BP)",
  "Broker's Pact (BP VIP)": "Broker's Pact (VIP BP)",
  "Các pack khác, vui lòng liên hệ": "Other packs — please contact 3K",
};

export function localizeGameName(game: Pick<Game, "slug" | "name">, lang: Language): string {
  if (lang === "vi") return game.name;
  return GAME_NAME_EN[game.slug] ?? game.name;
}

export function localizeGameSubtitle(game: Pick<Game, "slug" | "subtitle">, lang: Language): string {
  if (lang === "vi") return game.subtitle;
  return GAME_SUBTITLE_EN[game.slug] ?? game.subtitle;
}

export function localizeGameShortDesc(game: Pick<Game, "slug" | "shortDescription">, lang: Language): string {
  if (lang === "vi") return game.shortDescription;
  return GAME_SHORT_DESC_EN[game.slug] ?? game.shortDescription;
}

export function localizeGameFullDesc(game: Game, lang: Language): string {
  if (lang === "vi") return game.fullDescription;
  const enName = localizeGameName(game, "en");
  if (game.topUpType === "UID") {
    return `Official instant 1s UID top-up service for ${enName} by 3KNapGame. No account login required — simply provide your exact UID & Server when contacting 3K for fast, safe fulfillment.`;
  }
  return `Official LOGIN top-up service for ${enName} by 3KNapGame. Processed directly through official publisher channels, preserving all first-time x2 top-up bonuses with optional receipt proof on request.`;
}

export function localizeGameNotices(game: Game, lang: Language): string[] {
  if (lang === "vi") return game.notices;
  if (game.topUpType === "UID") {
    return [
      "Please double-check your exact UID & Server before ordering. Completed UID top-ups cannot be reversed if the wrong UID is provided.",
      "Top-up prices may vary over time — please message 3K directly to confirm the latest price before transferring.",
    ];
  }
  return [
    "All top-up packs retain official first-time x2 bonuses just like the in-game store.",
    "We never store plaintext passwords — 3K prioritizes 1-on-1 OTP verification when processing your order.",
  ];
}

export function localizeServerName(server: string, lang: Language): string {
  if (lang === "vi") return server;
  if (server === "Việt Nam") return "Vietnam";
  if (server === "Global (Quốc Tế)") return "Global";
  return server;
}

export function localizeCategoryName(name: string, lang: Language): string {
  if (lang === "vi") return name;
  if (CATEGORY_NAME_EN[name]) return CATEGORY_NAME_EN[name];
  if (name.startsWith("Thẻ Tháng & ")) {
    const rest = name.slice("Thẻ Tháng & ".length).replace("Kim Cương / Hồn Ngọc", "Diamonds / Soul Gems");
    return `Monthly Pass & ${rest}`;
  }
  return name;
}

export function localizeProductName(name: string, lang: Language): string {
  if (lang === "vi") return name;
  if (PRODUCT_EXACT_EN[name]) return PRODUCT_EXACT_EN[name];
  return name
    .replace(/Đá Sáng Thế/g, "Genesis Crystals")
    .replace(/Thời Không Tinh Thạch/g, "Chronal Nexus")
    .replace(/Mộng Ước Viễn Cổ/g, "Oneiric Shards")
    .replace(/Kim Cương \/ Hồn Ngọc/g, "Diamonds / Soul Gems")
    .replace(/\[Người Mới\]/g, "[Newcomer]")
    .replace(/\(BPP Thường\)/g, "(Standard BP)")
    .replace(/\(BPP Nâng Cao\)/g, "(Premium BP)")
    .replace(/\(BP Thường\)/g, "(Standard BP)")
    .replace(/\(BP Nâng Cao\)/g, "(Premium BP)")
    .replace(/\(Thẻ Tháng\)/g, "(Monthly Pass)")
    .replace(/\(30 Ngày\)/g, "(30 Days)")
    .replace(/^Gói (.+) Tiêu Chuẩn$/, "Standard $1 Pack")
    .replace(/^Gói (.+) Cao Cấp \(Max Pack\)$/, "Premium $1 Pack (Max)");
}

export function localizeStoredGameName(rawName: string, lang: Language): string {
  if (lang === "vi") return rawName;
  return rawName
    .replace("Thiên Tinh Kỳ Vực", "Miliastra Wonderland")
    .replace("LOGIN THƯỜNG", "Standard LOGIN")
    .replace("LOGIN thường", "Standard LOGIN")
    .replace("LOGIN STEAM", "Steam LOGIN")
    .replace("LOGIN Steam", "Steam LOGIN")
    .replace("Đấu La Đại Lục: Thế Giới Săn Hồn", "Soul Land: Hunter World")
    .replace("Quốc Tế", "Global");
}
