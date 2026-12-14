// Cria a assinatura mensal (valor do plano definido no banco, com desconto de cupom) no Mercado Pago.
// Segredos necessários: MP_ACCESS_TOKEN e SITE_URL (endereço público do app).
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ erro: "método não permitido" }, 405);

  const token = Deno.env.get("MP_ACCESS_TOKEN");
  const site = Deno.env.get("SITE_URL");
  if (!token || !site || !/^https:\/\//.test(site)) { console.error("MP_ACCESS_TOKEN ausente ou SITE_URL ausente/sem https"); return json({ erro: "Pagamento ainda não configurado." }, 503); }

  const url = Deno.env.get("SUPABASE_URL")!;
  const userClient = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data: { user } } = await userClient.auth.getUser();
  if (!user || !user.email) return json({ erro: "Entre na sua conta." }, 401);

  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: neg } = await admin.from("negocios").select("id, plano_status, plano_vence_em").eq("dono_id", user.id).maybeSingle();
  if (!neg) return json({ erro: "Cadastre seu negócio primeiro." }, 404);

  const { data: centavos, error: ep } = await admin.rpc("preco_plano", { p_negocio: neg.id });
  if (ep || !Number.isInteger(centavos) || centavos < 100) { console.error("preço do plano indisponível", ep); return json({ erro: "Não foi possível calcular o valor. Tente de novo." }, 500); }

  const { data: ass } = await admin.from("assinaturas").select("status, init_point").eq("negocio_id", neg.id).maybeSingle();
  const vigente = neg.plano_status === "ativo" && neg.plano_vence_em && new Date(neg.plano_vence_em) > new Date();
  if (ass?.status === "authorized" && vigente) return json({ erro: "Seu plano já está ativo." }, 409);
  if (ass?.status === "pending" && ass.init_point) return json({ url: ass.init_point });

  const r = await fetch("https://api.mercadopago.com/preapproval", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "X-Idempotency-Key": `${neg.id}-${Math.floor(Date.now() / 60000)}` },
    body: JSON.stringify({
      reason: "Página Amarela - plano mensal",
      external_reference: neg.id,
      payer_email: user.email,
      auto_recurring: { frequency: 1, frequency_type: "months", transaction_amount: centavos / 100, currency_id: "BRL" },
      back_url: site,
      notification_url: `${url}/functions/v1/webhook-mercadopago`,
      status: "pending",
    }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.init_point) { console.error("Mercado Pago recusou", r.status, JSON.stringify(d)); return json({ erro: "Não foi possível iniciar o pagamento. Tente de novo." }, 502); }

  const { error } = await admin.from("assinaturas").upsert({
    negocio_id: neg.id, mp_id: String(d.id), status: String(d.status ?? "pending"),
    init_point: d.init_point, atualizado_em: new Date().toISOString(),
  });
  if (error) { console.error(error); return json({ erro: "Erro ao salvar a assinatura." }, 500); }
  return json({ url: d.init_point });
});
