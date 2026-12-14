// Funções puras do webhook do Mercado Pago (testáveis fora do Supabase).
const enc = new TextEncoder();

export async function hmacHex(secret: string, msg: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(msg));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function safeEq(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

// Confere o cabeçalho x-signature ("ts=...,v1=...") com o segredo do app no Mercado Pago.
export async function assinaturaValida(
  xSignature: string | null, xRequestId: string | null, dataId: string | null, secret: string,
): Promise<boolean> {
  if (!xSignature || !secret) return false;
  let ts = "", v1 = "";
  for (const part of xSignature.split(",")) {
    const [k, v] = part.split("=", 2).map((s) => s.trim());
    if (k === "ts") ts = v ?? "";
    if (k === "v1") v1 = v ?? "";
  }
  if (!ts || !v1) return false;
  let manifest = "";
  if (dataId) manifest += `id:${dataId.toLowerCase()};`;
  if (xRequestId) manifest += `request-id:${xRequestId};`;
  manifest += `ts:${ts};`;
  return safeEq(await hmacHex(secret, manifest), v1.toLowerCase());
}

// Status do pagamento do Mercado Pago -> status da tabela pagamentos
export function statusPagamento(ap: { status?: string; payment?: { status?: string } }): string {
  const p = ap.payment?.status;
  if (p === "approved") return "pago";
  if (p === "refunded" || p === "charged_back") return "estornado";
  if (p === "rejected" || p === "cancelled" || ap.status === "cancelled") return "falhou";
  return "pendente";
}

// Status de um pagamento Pix do Mercado Pago -> status da tabela pagamentos
export function statusPix(st: string): string {
  if (st === "approved") return "pago";
  if (st === "refunded" || st === "charged_back") return "estornado";
  if (st === "rejected" || st === "cancelled") return "falhou";
  return "pendente";
}

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
