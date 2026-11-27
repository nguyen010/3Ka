import { NextResponse } from "next/server";
import { getCurrentUserRecord } from "@/lib/auth/session";
import { getDb, saveDb } from "@/lib/database/store";

export async function PATCH() {
  const user = await getCurrentUserRecord();
  const db = getDb();
  for (const n of db.notifications) {
    if (!n.userId || (user && n.userId === user.id)) {
      n.isRead = true;
    }
  }
  saveDb(db);
  return NextResponse.json({ ok: true });
}
