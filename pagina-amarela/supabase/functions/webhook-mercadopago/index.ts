// Webhook do Mercado Pago: confirma pagamentos da assinatura e ativa/renova o plano.
// Segredos necessários: MP_ACCESS_TOKEN e MP_WEBHOOK_SECRET.
import { createClient } from "npm:@supabase/supabase-js@2";
import { assinaturaValida, statusPagamento, statusPix, UUID } from "./mp.ts";

const MP = "https://api.mercadopago.com";
const ok = (b: unknown = { ok: true }, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });

async function mpGet(path: string, token: string): Promise<{ status: number; data: any }> {
  const r = await fetch(MP + path, { headers: { Authorization: `Bearer ${token}` } });
  let data: any = null;
  try { data = await r.json(); } catch { /* sem corpo */ }
  return { status: r.status, data };
}

// Valor mínimo aceito: o preço atual do plano para esse negócio (já com desconto de cupom).
async function precoMinimo(admin: any, negocio: string): Promise<number> {
  const { data, error } = await admin.rpc("preco_plano", { p_negocio: negocio });
  if (error || !Number.isInteger(data)) throw error ?? new Error("preço indisponível");
  return data as number;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return ok({ erro: "método" }, 405);
  const token = Deno.env.get("MP_ACCESS_TOKEN");
  const secret = Deno.env.get("MP_WEBHOOK_SECRET");
  if (!token || !secret) { console.error("segredos do Mercado Pago ausentes"); return ok({ erro: "não configurado" }, 503); }

  const url = new URL(req.url);
  let body: any = {};
  try { body = await req.json(); } catch { /* corpo vazio */ }
  const dataId = String(url.searchParams.get("data.id") ?? body?.data?.id ?? "");
  const valida = await assinaturaValida(req.headers.get("x-signature"), req.headers.get("x-request-id"),
    url.searchParams.get("data.id") ?? body?.data?.id ?? null, secret);
  if (!valida) { console.warn("assinatura inválida"); return ok({ erro: "assinatura inválida" }, 401); }

  const tipo = String(body?.type ?? url.searchParams.get("type") ?? url.searchParams.get("topic") ?? "");
  if (!dataId || !/^[\w-]+$/.test(dataId)) return ok();

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  try {
    if (tipo === "subscription_preapproval") {
      const r = await mpGet(`/preapproval/${dataId}`, token);
      if (r.status === 404) return ok();            // notificação de teste ou id desconhecido
      if (r.status !== 200) return ok({ erro: "mp" }, 500); // o Mercado Pago tenta de novo
      const negocio = String(r.data.external_reference ?? "");
      if (!UUID.test(negocio)) return ok();
      const { data: atual } = await admin.from("assinaturas").select("mp_id").eq("negocio_id", negocio).maybeSingle();
      if (!atual || atual.mp_id !== String(r.data.id)) return ok(); // não é a assinatura que criamos
      const { error } = await admin.from("assinaturas")
        .update({ status: String(r.data.status), atualizado_em: new Date().toISOString() }).eq("negocio_id", negocio);
      if (error) throw error;
      return ok();
    }

    if (tipo === "subscription_authorized_payment") {
      const ap = await mpGet(`/authorized_payments/${dataId}`, token);
      if (ap.status === 404) return ok();
      if (ap.status !== 200) return ok({ erro: "mp" }, 500);
      const pre = await mpGet(`/preapproval/${ap.data.preapproval_id}`, token);
      if (pre.status === 404) return ok();
      if (pre.status !== 200) return ok({ erro: "mp" }, 500);
      const negocio = String(pre.data.external_reference ?? "");
      if (!UUID.test(negocio)) return ok();
      const { data: atual } = await admin.from("assinaturas").select("mp_id").eq("negocio_id", negocio).maybeSingle();
      if (!atual || atual.mp_id !== String(pre.data.id)) return ok();

      const centavos = Math.round(Number(ap.data.transaction_amount) * 100);
      let status = statusPagamento(ap.data);
      if (status === "pago" && centavos < await precoMinimo(admin, negocio)) {
        console.error("valor menor que o plano", centavos); status = "pendente";
      }
      const { error } = await admin.rpc("registrar_pagamento", {
        p_negocio: negocio, p_provedor: "mercadopago", p_provedor_id: `ap-${ap.data.id}`,
        p_valor_centavos: centavos, p_status: status,
      });
      if (error) throw error;
      return ok();
    }
    if (tipo === "payment") {
      const pg = await mpGet(`/v1/payments/${dataId}`, token);
      if (pg.status === 404) return ok();
      if (pg.status !== 200) return ok({ erro: "mp" }, 500);
      if (pg.data.payment_method_id !== "pix") return ok(); // cartão da assinatura vem por authorized_payment
      const negocio = String(pg.data.external_reference ?? "");
      if (!UUID.test(negocio)) return ok();
      const { data: neg } = await admin.from("negocios").select("id").eq("id", negocio).maybeSingle();
      if (!neg) return ok();
      const centavos = Math.round(Number(pg.data.transaction_amount) * 100);
      let status = statusPix(String(pg.data.status ?? ""));
      if (status === "pago" && centavos < await precoMinimo(admin, negocio)) { console.error("valor menor que o plano", centavos); status = "pendente"; }
      const { error } = await admin.rpc("registrar_pagamento", {
        p_negocio: negocio, p_provedor: "mercadopago", p_provedor_id: `pix-${pg.data.id}`,
        p_valor_centavos: centavos, p_status: status,
      });
      if (error) throw error;
      return ok();
    }
  } catch (e) {
    console.error("erro no webhook", e);
    return ok({ erro: "interno" }, 500);
  }
  return ok(); // outros tipos não precisam de ação
});
