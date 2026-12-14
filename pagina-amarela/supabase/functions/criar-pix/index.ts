// Gera um Pix (QR Code + copia e cola) no valor do plano (definido no banco, com desconto de cupom). Pago = +30 dias.
// Segredo necessário: MP_ACCESS_TOKEN.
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
  if (!token) { console.error("MP_ACCESS_TOKEN ausente"); return json({ erro: "Pagamento ainda não configurado." }, 503); }

  const url = Deno.env.get("SUPABASE_URL")!;
  const userClient = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data: { user } } = await userClient.auth.getUser();
  if (!user || !user.email) return json({ erro: "Entre na sua conta." }, 401);

  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: neg } = await admin.from("negocios").select("id").eq("dono_id", user.id).maybeSingle();
  if (!neg) return json({ erro: "Cadastre seu negócio primeiro." }, 404);
  const { data: centavos, error: ep } = await admin.rpc("preco_plano", { p_negocio: neg.id });
  if (ep || !Number.isInteger(centavos) || centavos < 100) { console.error("preço do plano indisponível", ep); return json({ erro: "Não foi possível calcular o valor. Tente de novo." }, 500); }

  const r = await fetch("https://api.mercadopago.com/v1/payments", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`, "Content-Type": "application/json",
      "X-Idempotency-Key": `pix-${neg.id}-${centavos}-${Math.floor(Date.now() / 60000)}`,
    },
    body: JSON.stringify({
      transaction_amount: centavos / 100,
      description: "Página Amarela - plano mensal (Pix)",
      payment_method_id: "pix",
      external_reference: neg.id,
      payer: { email: user.email },
      notification_url: `${url}/functions/v1/webhook-mercadopago`,
      date_of_expiration: new Date(Date.now() + 30 * 60 * 1000).toISOString().replace("Z", "-00:00"),
    }),
  });
  const d = await r.json().catch(() => ({}));
  const td = d?.point_of_interaction?.transaction_data;
  if (!r.ok || !td?.qr_code) { console.error("Mercado Pago recusou o Pix", r.status, JSON.stringify(d)); return json({ erro: "Não foi possível gerar o Pix. Tente de novo." }, 502); }
  return json({ copia: td.qr_code, qr: td.qr_code_base64 ?? null, link: td.ticket_url ?? null, centavos });
});
