/**
 * WhatsApp contact links.
 *
 * The number is deliberately NOT in this repository or in any page copy. It lives in
 * the deployment environment as `WHATSAPP_NUMBER` (international format, digits only,
 * including the country code). Two access paths:
 *
 * - `whatsappLink(text)` — safe to use in client components. It points at
 *   `/api/whatsapp`, a route handler that reads the number on the server and redirects
 *   to the real wa.me chat.
 * - `whatsappChatHref(text)` — server-only. Builds the direct wa.me URL so the chat
 *   assistant can share the actual link in a conversation.
 */

export function whatsappNumber(): string {
  return (process.env.WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
}

/** Direct wa.me link. Server-side only — only call this where the response is not public. */
export function whatsappChatHref(text = ""): string | undefined {
  const number = whatsappNumber();
  if (!number) return undefined;
  const query = text ? `?text=${encodeURIComponent(text.slice(0, 900))}` : "";
  return `https://wa.me/${number}${query}`;
}

/** Same-origin link that resolves the number server-side. Safe in client components. */
export function whatsappLink(text = ""): string {
  return text
    ? `/api/whatsapp?text=${encodeURIComponent(text.slice(0, 900))}`
    : "/api/whatsapp";
}
