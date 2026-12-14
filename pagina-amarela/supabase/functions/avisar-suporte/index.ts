// Avisa por e-mail (via Resend) a cada mensagem do chat de suporte e a cada sugestão enviada:
// usuário escreve -> e-mail para o suporte; suporte responde -> e-mail para o usuário.
// Chamada pelo gatilho do banco (pg_net) com um código secreto guardado no banco.
// Segredo necessário nas Edge Functions: RESEND_API_KEY.
import { createClient } from "npm:@supabase/supabase-js@2";

const SITE = "https://www.pagiamarela.com.br";
const DE = "Página Amarela <nao-responda@pagiamarela.com.br>";
const PARA = "suporte.paginamarela@gmail.com";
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

  let corpo: { conversa_id?: string; mensagem_id?: number; do_suporte?: boolean; sugestao_id?: number } = {};
  try { corpo = await req.json(); } catch { return json({ erro: "corpo inválido" }, 400); }

  // Sugestão do botão "Ajude-nos a melhorar"
  if (corpo.sugestao_id) {
    const { data: sg } = await admin.from("sugestoes").select("nome,contato,texto,user_id,criado_em").eq("id", corpo.sugestao_id).maybeSingle();
    if (!sg) return json({ erro: "não encontrado" }, 404);
    let quem = String(sg.nome ?? "").trim().slice(0, 60), contato = String(sg.contato ?? "").trim().slice(0, 120);
    if (sg.user_id) {
      const { data: u } = await admin.auth.admin.getUserById(sg.user_id);
      if (u?.user?.email) contato = u.user.email;
      if (!quem) quem = String(u?.user?.user_metadata?.nome ?? "").slice(0, 60);
    }
    const emailOk = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(contato);
    const htmlS = `<div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#222">
<div style="background:#FFC800;border-radius:14px;padding:18px 20px;font-size:22px;font-weight:800">Página Amarela · Sugestão</div>
<h2 style="margin:24px 0 8px">Nova sugestão${quem ? " de " + esc(quem) : ""}</h2>
<p style="line-height:1.5;background:#f6f6f6;border-radius:12px;padding:14px 16px;white-space:pre-wrap">${esc(String(sg.texto))}</p>
<p style="font-size:14px;color:#444">Contato: ${contato ? esc(contato) : "não informado"}${sg.user_id ? " (conta cadastrada)" : ""}</p>
${emailOk ? '<p style="font-size:13px;color:#666">Responda este e-mail para falar direto com a pessoa.</p>' : ""}</div>`;
    const rs = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${chave}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: DE, to: [PARA], subject: `Sugestão${quem ? " de " + quem : ""}: ${String(sg.texto).replace(/\s+/g, " ").slice(0, 50)}`,
        html: htmlS, ...(emailOk ? { reply_to: contato } : {}) }),
    });
    if (!rs.ok) { console.error("Resend recusou", rs.status, (await rs.text()).slice(0, 200)); return json({ erro: "envio" }, 502); }
    return json({ ok: true });
  }
  if (!corpo.conversa_id || !corpo.mensagem_id) return json({ erro: "faltam dados" }, 400);

  const { data: conv } = await admin.from("suporte_conversas").select("usuario_nome,usuario_id").eq("id", corpo.conversa_id).maybeSingle();
  const { data: msg } = await admin.from("suporte_mensagens").select("texto").eq("id", corpo.mensagem_id).eq("conversa_id", corpo.conversa_id).maybeSingle();
  if (!conv || !msg) return json({ erro: "não encontrado" }, 404);

  const nome = String(conv.usuario_nome).slice(0, 60);
  let para = PARA, assunto = `Suporte: nova mensagem de ${nome}`, titulo = `Nova mensagem de ${esc(nome)}`;
  let rodape = 'Entre com a sua conta de suporte e toque em "Suporte" para responder.', botao = "Abrir o site e responder";
  if (corpo.do_suporte === true) {
    const { data: u } = await admin.auth.admin.getUserById(conv.usuario_id);
    if (!u?.user?.email) { console.warn("usuário sem e-mail"); return json({ erro: "sem e-mail" }, 404); }
    para = u.user.email;
    assunto = "A Página Amarela respondeu sua mensagem";
    titulo = "O suporte respondeu você";
    rodape = 'Para responder, entre no site e toque em "Suporte".';
    botao = "Ver a resposta";
  }
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#222">
<div style="background:#FFC800;border-radius:14px;padding:18px 20px;font-size:22px;font-weight:800">Página Amarela · Suporte</div>
<h2 style="margin:24px 0 8px">${titulo}</h2>
<p style="line-height:1.5;background:#f6f6f6;border-radius:12px;padding:14px 16px;white-space:pre-wrap">${esc(String(msg.texto))}</p>
<p style="margin:24px 0"><a href="${SITE}" style="background:#FFC800;color:#222;text-decoration:none;font-weight:700;padding:14px 22px;border-radius:12px;display:inline-block">${botao}</a></p>
<p style="font-size:13px;color:#666">${rodape}</p></div>`;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${chave}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: DE, to: [para], subject: assunto, html }),
  });
  if (!r.ok) { console.error("Resend recusou", r.status, (await r.text()).slice(0, 200)); return json({ erro: "envio" }, 502); }
  return json({ ok: true });
});
