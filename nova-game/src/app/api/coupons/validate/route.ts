import { NextRequest, NextResponse } from "next/server";
import { calculateCouponDiscount, getDb } from "@/lib/database/store";
import { couponValidateSchema } from "@/lib/validation/schemas";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = couponValidateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { valid: false, message: parsed.error.issues[0]?.message || "Mã không hợp lệ." },
        { status: 400 }
      );
    }

    const db = getDb();
    const result = calculateCouponDiscount(
      db,
      parsed.data.code,
      parsed.data.subtotalVnd
    );

    return NextResponse.json(result, { status: result.valid ? 200 : 400 });
  } catch {
    return NextResponse.json(
      { valid: false, message: "Không thể kiểm tra mã giảm giá." },
      { status: 500 }
    );
  }
}
