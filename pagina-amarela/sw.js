// Service worker da Página Amarela: deixa o app instalável e abre mesmo com internet fraca.
// Estratégia: sempre tenta a rede primeiro (assim as atualizações chegam na hora) e usa a cópia guardada só se estiver sem internet.
// Nunca guarda dados do Supabase (login, perfis, mensagens, pagamentos): só os arquivos do próprio site.
const CACHE = "pa-v1";
const BASE = ["/", "/index.html", "/css/app.css", "/js/app.js", "/js/config.js", "/icons/icon-192.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASE)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;           // só arquivos do próprio site
  if (url.pathname.startsWith("/.well-known/")) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && res.type === "basic") { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); }
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || (req.mode === "navigate" ? caches.match("/index.html") : Response.error()))),
  );
});
