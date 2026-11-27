import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { getDb } from "@/lib/database/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  const db = getDb();

  const notifications = db.notifications
    .filter((n) => !n.userId || (user && n.userId === user.id))
    .slice(0, 15);

  if (!user) {
    return NextResponse.json({
      user: null,
      notifications,
      orders: [],
      transactions: [],
      tickets: [],
    });
  }

  const orders = db.orders.filter(
    (o) =>
      o.userId === user.id ||
      o.customerEmail.toLowerCase() === user.email.toLowerCase()
  );
  const transactions = db.transactions.filter((t) => t.userId === user.id);
  const tickets = db.tickets.filter((t) => t.userId === user.id);

  return NextResponse.json({
    user,
    notifications,
    orders,
    transactions,
    tickets,
  });
}
