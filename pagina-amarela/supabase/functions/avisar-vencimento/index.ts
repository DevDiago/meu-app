// Avisa por e-mail (via Resend) quem está a até 5 dias de o plano vencer.
// Chamada todo dia pelo agendador do banco (pg_cron + pg_net), com um código secreto guardado no banco.
// Segredo necessário nas Edge Functions: RESEND_API_KEY.
import { createClient } from "npm:@supabase/supabase-js@2";

const SITE = "https://www.pagiamarela.com.br";
const DE = "Página Amarela <nao-responda@pagiamarela.com.br>";
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });
const esc = (t: string) =>
  t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
function iguais(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ erro: "método" }, 405);
  const chave = (Deno.env.get("RESEND_API_KEY") ?? "").trim();
  if (!chave) { console.error("RESEND_API_KEY ausente"); return json({ erro: "não configurado" }, 503); }

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: cfg } = await admin.from("config_interna").select("valor").eq("chave", "cron").maybeSingle();
  const enviado = req.headers.get("x-cron-secret") ?? "";
  if (!cfg || !enviado || !iguais(enviado, cfg.valor)) { console.warn("pedido sem código válido"); return json({ erro: "não autorizado" }, 401); }

  const { data: lista, error } = await admin.rpc("negocios_a_vencer", { p_dias: 5 });
  if (error) { console.error("erro ao listar", error.message); return json({ erro: "interno" }, 500); }

  let ok = 0, falhas = 0;
  for (const n of lista ?? []) {
    try {
      const { data: u } = await admin.auth.admin.getUserById(n.dono_id);
      const para = u?.user?.email;
      if (!para) { falhas++; continue; }
      const dias = Math.max(1, Math.ceil((new Date(n.vence_em).getTime() - Date.now()) / 864e5));
      const data = new Date(n.vence_em).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
      const html = `<div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#222">
<div style="background:#FFC800;border-radius:14px;padding:18px 20px;font-size:22px;font-weight:800">Página Amarela</div>
<h2 style="margin:24px 0 8px">Seu plano vence em ${dias} ${dias === 1 ? "dia" : "dias"}</h2>
<p style="line-height:1.5">O plano de <b>${esc(n.nome)}</b> vence em <b>${data}</b>. Depois dessa data o seu perfil deixa de aparecer na busca.</p>
<p style="line-height:1.5">Para continuar recebendo clientes, renove agora: entre no painel e toque em <b>Renovar agora</b>. Cada pagamento por Pix libera mais 30 dias.</p>
<p style="margin:24px 0"><a href="${SITE}" style="background:#FFC800;color:#222;text-decoration:none;font-weight:700;padding:14px 22px;border-radius:12px;display:inline-block">Renovar meu plano</a></p>
<p style="font-size:13px;color:#666">Se você já renovou, pode ignorar este e-mail.</p></div>`;
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${chave}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: DE, to: [para], subject: `Seu plano na Página Amarela vence em ${dias} ${dias === 1 ? "dia" : "dias"}`, html }),
      });
      if (!r.ok) { console.error("Resend recusou", r.status, (await r.text()).slice(0, 200)); falhas++; continue; }
      await admin.rpc("marcar_aviso", { p_negocio: n.negocio_id, p_vence: n.vence_em });
      ok++;
    } catch (e) { console.error("falha ao avisar", String(e)); falhas++; }
  }
  console.log("avisos enviados", ok, "falhas", falhas);
  return json({ enviados: ok, falhas });
});
