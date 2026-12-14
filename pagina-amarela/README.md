# Página Amarela

Diretório mobile-first de serviços (aba **Serviços**) e vendedores (aba **Vendas**).
Site estático (HTML, CSS e JavaScript puros, sem etapa de build) instalável como app (PWA),
com backend no Supabase (Postgres, Auth, Storage, Edge Functions) e pagamentos pelo Mercado Pago.

## Estrutura
- `index.html`: telas do app.
- `css/app.css`: estilos.
- `js/app.js`: lógica do app.
- `js/config.js`: endereço do Supabase e a chave **pública** (publishable), feita para ficar no navegador.
- `icons/`: ícones do app; `icons/cat/` tem os ícones das categorias (Fluent Emoji, Microsoft, licença MIT em `icons/cat/LICENSE.txt`).
- `supabase/functions/`: Edge Functions (Pix, assinatura, webhook do Mercado Pago e avisos por e-mail).
- `banco/`: esquema do banco e scripts de teste.
- `_headers`, `_redirects`, `manifest.webmanifest`, `sw.js`, `assetlinks.json`: configuração do Netlify, do PWA e do app Android.

## Rodar no computador
Abra um terminal na pasta e rode `python3 -m http.server 8000`, depois acesse http://localhost:8000.

## Publicar
Netlify (ou outra hospedagem estática): publique esta pasta, sem comando de build.

## Segurança
- No código só existe a chave **publishable** do Supabase. A proteção dos dados vem das regras (RLS) do banco.
- Nunca coloque no repositório: a chave `service_role`, o Access Token e a chave do webhook do Mercado Pago,
  a chave do Resend ou qualquer arquivo `.env`. Esses segredos ficam só em Supabase → Edge Functions → Secrets.
