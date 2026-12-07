import { NextResponse } from "next/server";
import { whatsappChatHref } from "@/lib/whatsapp";

export const runtime = "nodejs";

/**
 * Resolves a WhatsApp CTA to the real chat without putting the number in client code.
 * The browser hits /api/whatsapp?text=…, this route reads WHATSAPP_NUMBER on the server
 * and redirects to wa.me.
 */
export async function GET(req: Request) {
  const text = new URL(req.url).searchParams.get("text") ?? "";
  const target = whatsappChatHref(text);

  if (!target) {
    console.warn("WHATSAPP_NUMBER is not set — falling back to the booking page.");
    return NextResponse.redirect(new URL("/book", req.url), 302);
  }

  return NextResponse.redirect(target, 302);
}
