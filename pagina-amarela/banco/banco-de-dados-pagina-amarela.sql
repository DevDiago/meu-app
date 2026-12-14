-- =====================================================================
-- Página Amarela: banco de dados (PostgreSQL / Supabase)
-- Cole no "SQL Editor" do Supabase e execute. Não foi testado em um
-- banco real: rode primeiro num projeto de teste.
-- =====================================================================

-- ---------- CATEGORIAS ----------
create table categorias (
  id    serial primary key,
  nome  text not null unique,
  icone text
);

insert into categorias (nome, icone) values
 ('Eletricista','⚡'),('Encanador','🔧'),('Pintor','🎨'),('Ar-condicionado','❄️'),
 ('Limpeza','🧹'),('Marceneiro','🪚'),('Chaveiro','🔑'),('Marido de aluguel','🔨'),
 ('Beleza','💅'),('Jardinagem','🌿'),('Mecânico','🚗'),('Pet','🐾'),
 ('Mudanças','📦'),('Aulas particulares','📚'),('Montador de móveis','🪑'),('Barbearia','💈'),('Babá','👶'),('Cozinheira','👩‍🍳'),('Informática','💻'),('Outros','➕');

-- ---------- NEGÓCIOS (um por dono) ----------
create table negocios (
  id             uuid primary key default gen_random_uuid(),
  dono_id        uuid not null unique references auth.users(id) on delete cascade,
  nome           text not null check (char_length(nome) between 2 and 80),
  categoria_id   int  not null references categorias(id),
  cidade         text not null,
  descricao      text not null default '' check (char_length(descricao) <= 600),
  whatsapp       text not null check (whatsapp ~ '^[0-9]{10,11}$'),
  email          text not null,
  online         boolean not null default false,
  capa_url       text,
  horario        text not null default '' check (char_length(horario) <= 120),
  regiao         text not null default '' check (char_length(regiao) <= 120),
  plano_status   text not null default 'pendente'
                 check (plano_status in ('pendente','ativo','vencido','cancelado')),
  plano_vence_em timestamptz,
  criado_em      timestamptz not null default now()
);
create index on negocios (categoria_id, cidade) where plano_status = 'ativo';

-- ---------- FOTOS (até 30 por negócio) ----------
create table fotos (
  id         uuid primary key default gen_random_uuid(),
  negocio_id uuid not null references negocios(id) on delete cascade,
  url        text not null,
  ordem      int  not null default 0,
  criado_em  timestamptz not null default now()
);

create function limite_fotos() returns trigger language plpgsql set search_path = public as $$
begin
  if (select count(*) from public.fotos where negocio_id = new.negocio_id) >= 30 then
    raise exception 'Limite de 30 fotos por negócio';
  end if;
  return new;
end $$;
create trigger fotos_limite before insert on fotos
  for each row execute function limite_fotos();

-- ---------- AVALIAÇÕES ----------
create table avaliacoes (
  id         uuid primary key default gen_random_uuid(),
  negocio_id uuid not null references negocios(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  autor_nome text not null check (char_length(autor_nome) between 1 and 60),
  nota       smallint not null check (nota between 1 and 5),
  texto      text not null check (char_length(texto) <= 500),
  criado_em  timestamptz not null default now(),
  resposta   text check (char_length(resposta) <= 300),   -- resposta do profissional
  respondido_em timestamptz,
  oculta     boolean not null default false,              -- moderação: oculta da vista pública
  unique (negocio_id, user_id)               -- uma avaliação por cliente
);

-- ---------- PAGAMENTOS (escritos só pelo servidor) ----------
create table pagamentos (
  id            uuid primary key default gen_random_uuid(),
  negocio_id    uuid not null references negocios(id) on delete cascade,
  provedor      text not null,               -- ex.: 'mercadopago', 'stripe'
  provedor_id   text not null unique,        -- id da cobrança no provedor
  valor_centavos int not null default 2990,  -- R$ 29,90
  status        text not null check (status in ('pendente','pago','falhou','estornado')),
  criado_em     timestamptz not null default now()
);

-- ---------- VISTA PÚBLICA (só planos ativos, com nota média) ----------
create view negocios_publicos with (security_invoker = true) as
select n.id, n.nome, c.nome as categoria, n.cidade, n.descricao, n.whatsapp,
       n.email, n.online, n.capa_url,
       coalesce(round(avg(a.nota), 1), 0) as nota_media,
       count(a.id) as total_avaliacoes,
       n.horario, n.regiao
from negocios n
join categorias c on c.id = n.categoria_id
left join avaliacoes a on a.negocio_id = n.id and not a.oculta
where n.plano_status = 'ativo'
group by n.id, c.nome;

-- ---------- SEGURANÇA (Row Level Security) ----------
alter table categorias enable row level security;
alter table negocios   enable row level security;
alter table fotos      enable row level security;
alter table avaliacoes enable row level security;
alter table pagamentos enable row level security;

create policy cat_leitura on categorias for select using (true);

-- Negócios: o público vê só os ativos; o dono vê e edita o seu.
create policy neg_leitura on negocios for select
  using (plano_status = 'ativo' or dono_id = auth.uid());
create policy neg_criar on negocios for insert to authenticated
  with check (dono_id = auth.uid() and plano_status = 'pendente');
create policy neg_editar on negocios for update to authenticated
  using (dono_id = auth.uid()) with check (dono_id = auth.uid());

-- O dono NÃO pode mudar plano nem dono: só o servidor (service role) ativa o plano.
revoke update on negocios from authenticated;
grant update (nome, categoria_id, cidade, descricao, whatsapp, email, online, capa_url, horario, regiao)
  on negocios to authenticated;

-- Fotos: leitura pública dos negócios ativos; só o dono envia ou remove.
create policy fotos_leitura on fotos for select using (
  exists (select 1 from negocios n where n.id = negocio_id
          and (n.plano_status = 'ativo' or n.dono_id = auth.uid())));
create policy fotos_dono_insere on fotos for insert to authenticated with check (
  exists (select 1 from negocios n where n.id = negocio_id and n.dono_id = auth.uid()));
create policy fotos_dono_remove on fotos for delete to authenticated using (
  exists (select 1 from negocios n where n.id = negocio_id and n.dono_id = auth.uid()));

-- Avaliações: leitura pública; cliente logado avalia (menos o próprio negócio).
create policy aval_leitura on avaliacoes for select using (
  not oculta and exists (select 1 from negocios n where n.id = negocio_id and n.plano_status = 'ativo'));
create policy aval_criar on avaliacoes for insert to authenticated with check (
  user_id = auth.uid()
  and not exists (select 1 from negocios n where n.id = negocio_id and n.dono_id = auth.uid()));
create policy aval_editar on avaliacoes for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy aval_apagar on avaliacoes for delete to authenticated
  using (user_id = auth.uid());
-- O cliente só escreve nota/texto; resposta e "oculta" ficam fora do alcance dele.
revoke insert, update on avaliacoes from authenticated;
grant insert (negocio_id, user_id, autor_nome, nota, texto) on avaliacoes to authenticated;
grant update (nota, texto) on avaliacoes to authenticated;

-- Só o dono do negócio responde a uma avaliação (função com checagem de dono).
create function responder_avaliacao(p_id uuid, p_texto text) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.avaliacoes a
     set resposta = nullif(btrim(p_texto), ''), respondido_em = now()
   where a.id = p_id
     and exists (select 1 from public.negocios n where n.id = a.negocio_id and n.dono_id = auth.uid());
  if not found then raise exception 'sem permissão' using errcode = '42501'; end if;
end $$;
revoke all on function responder_avaliacao(uuid, text) from public, anon;
grant execute on function responder_avaliacao(uuid, text) to authenticated;

-- Denúncias de avaliação ou perfil (usuário logado; cada um lê só as próprias).
create table denuncias (
  id            uuid primary key default gen_random_uuid(),
  tipo          text not null check (tipo in ('avaliacao','perfil')),
  avaliacao_id  uuid references avaliacoes(id) on delete cascade,
  negocio_id    uuid references negocios(id) on delete cascade,
  denunciante_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  motivo        text not null check (motivo in ('ofensivo','falso','spam','outro')),
  detalhe       text not null default '' check (char_length(detalhe) <= 300),
  status        text not null default 'aberta' check (status in ('aberta','analisada')),
  criado_em     timestamptz not null default now(),
  check ((tipo = 'avaliacao' and avaliacao_id is not null and negocio_id is null)
      or (tipo = 'perfil' and negocio_id is not null and avaliacao_id is null))
);
create unique index denuncias_aval_unica on denuncias (denunciante_id, avaliacao_id) where avaliacao_id is not null;
create unique index denuncias_perfil_unica on denuncias (denunciante_id, negocio_id) where negocio_id is not null;
alter table denuncias enable row level security;
revoke all on denuncias from anon, authenticated;
grant select on denuncias to authenticated;
grant insert (tipo, avaliacao_id, negocio_id, motivo, detalhe) on denuncias to authenticated;
create policy den_ler on denuncias for select to authenticated using (denunciante_id = auth.uid());
create policy den_criar on denuncias for insert to authenticated with check (denunciante_id = auth.uid());

-- Pagamentos: o dono só lê; gravação apenas pelo servidor (webhook do provedor).
create policy pag_leitura on pagamentos for select to authenticated using (
  exists (select 1 from negocios n where n.id = negocio_id and n.dono_id = auth.uid()));

-- ---------- ARMAZENAMENTO DE IMAGENS ----------
insert into storage.buckets (id, name, public) values ('fotos', 'fotos', true)
  on conflict do nothing;
-- Cada dono só mexe na própria pasta: fotos/<id-do-usuário>/arquivo.jpg
create policy fotos_upload on storage.objects for insert to authenticated with check (
  bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy fotos_apagar on storage.objects for delete to authenticated using (
  bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------- ATIVAÇÃO DO PLANO (rodar no SERVIDOR, com a chave service_role) ----------
-- Quando o provedor confirmar o pagamento (webhook):
--   update negocios set plano_status = 'ativo', plano_vence_em = now() + interval '30 days'
--   where id = :negocio_id;
-- Um job diário marca os vencidos:
--   update negocios set plano_status = 'vencido'
--   where plano_status = 'ativo' and plano_vence_em < now();

-- ---------- EVENTOS / PAINEL DE NÚMEROS (passo 7) ----------
create table eventos (
  id         bigint generated always as identity primary key,
  negocio_id uuid not null references negocios(id) on delete cascade,
  tipo       text not null check (tipo in ('view','wa','tel','mail')),
  criado_em  timestamptz not null default now()
);
create index eventos_negocio_data on eventos (negocio_id, criado_em desc);
alter table eventos enable row level security;
revoke all on eventos from anon, authenticated;
grant insert (negocio_id, tipo) on eventos to anon, authenticated;
grant select on eventos to authenticated;
-- Qualquer visitante registra evento de negócio ativo, exceto o próprio dono.
create policy ev_registrar on eventos for insert to anon, authenticated with check (
  exists (select 1 from negocios n
          where n.id = negocio_id and n.plano_status = 'ativo'
            and n.dono_id is distinct from auth.uid()));
-- Só o dono lê os eventos do próprio negócio.
create policy ev_dono_le on eventos for select to authenticated using (
  exists (select 1 from negocios n where n.id = negocio_id and n.dono_id = auth.uid()));
create function meus_numeros(p_dias int default 30)
returns table (dia date, tipo text, total bigint)
language sql stable set search_path = public as $$
  select (e.criado_em at time zone 'America/Sao_Paulo')::date, e.tipo, count(*)
  from public.eventos e
  where e.criado_em >= now() - make_interval(days => least(greatest(p_dias,1),365))
  group by 1, 2
  order by 1
$$;
revoke all on function meus_numeros(int) from public, anon;
grant execute on function meus_numeros(int) to authenticated;

-- ---------- CHAT EM TEMPO REAL (passo 8) ----------
create table conversas (
  id           uuid primary key default gen_random_uuid(),
  negocio_id   uuid not null references negocios(id) on delete cascade,
  cliente_id   uuid not null default auth.uid() references auth.users(id) on delete cascade,
  cliente_nome text not null check (char_length(cliente_nome) between 1 and 60),
  criado_em    timestamptz not null default now(),
  ultima_em    timestamptz not null default now(),
  unique (negocio_id, cliente_id)
);
create index conversas_negocio on conversas (negocio_id, ultima_em desc);
create table mensagens (
  id           bigint generated always as identity primary key,
  conversa_id  uuid not null references conversas(id) on delete cascade,
  remetente_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  texto        text not null check (char_length(btrim(texto)) between 1 and 1000),
  criado_em    timestamptz not null default now()
);
create index mensagens_conversa on mensagens (conversa_id, criado_em);
create function mensagem_atualiza_conversa() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.conversas set ultima_em = new.criado_em where id = new.conversa_id;
  return new;
end $$;
revoke all on function mensagem_atualiza_conversa() from public, anon, authenticated;
create trigger mensagens_ultima after insert on mensagens
  for each row execute function mensagem_atualiza_conversa();
alter table conversas enable row level security;
alter table mensagens enable row level security;
revoke all on conversas, mensagens from anon, authenticated;
grant select on conversas, mensagens to authenticated;
grant insert (negocio_id, cliente_nome) on conversas to authenticated;
grant insert (conversa_id, texto) on mensagens to authenticated;
create policy conv_ler on conversas for select to authenticated using (
  cliente_id = auth.uid()
  or exists (select 1 from negocios n where n.id = negocio_id and n.dono_id = auth.uid()));
create policy conv_criar on conversas for insert to authenticated with check (
  cliente_id = auth.uid()
  and exists (select 1 from negocios n
              where n.id = negocio_id and n.plano_status = 'ativo' and n.dono_id <> auth.uid()));
create policy msg_ler on mensagens for select to authenticated using (
  exists (select 1 from conversas c where c.id = conversa_id
          and (c.cliente_id = auth.uid()
               or exists (select 1 from negocios n where n.id = c.negocio_id and n.dono_id = auth.uid()))));
create policy msg_criar on mensagens for insert to authenticated with check (
  remetente_id = auth.uid()
  and exists (select 1 from conversas c where c.id = conversa_id
          and (c.cliente_id = auth.uid()
               or exists (select 1 from negocios n where n.id = c.negocio_id and n.dono_id = auth.uid()))));
alter publication supabase_realtime add table mensagens;

-- ---------- PAGAMENTO MERCADO PAGO (passo 9) ----------
create table assinaturas (
  negocio_id    uuid primary key references negocios(id) on delete cascade,
  mp_id         text unique,
  status        text not null default 'pending',
  init_point    text,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
alter table assinaturas enable row level security;
revoke all on assinaturas from anon, authenticated;
grant select (negocio_id, status, atualizado_em) on assinaturas to authenticated;
create policy ass_dono_le on assinaturas for select to authenticated using (
  exists (select 1 from negocios n where n.id = negocio_id and n.dono_id = auth.uid()));
create unique index pagamentos_provedor_unico on pagamentos (provedor, provedor_id);
create function registrar_pagamento(p_negocio uuid, p_provedor text, p_provedor_id text,
                                    p_valor_centavos int, p_status text)
returns text language plpgsql security definer set search_path = public as $$
declare prev text;
begin
  if p_status not in ('pendente','pago','falhou','estornado') then
    raise exception 'status inválido';
  end if;
  select status into prev from public.pagamentos
   where provedor = p_provedor and provedor_id = p_provedor_id for update;
  if not found then
    insert into public.pagamentos(negocio_id, provedor, provedor_id, valor_centavos, status)
    values (p_negocio, p_provedor, p_provedor_id, p_valor_centavos, p_status);
  elsif prev <> p_status then
    update public.pagamentos set status = p_status
     where provedor = p_provedor and provedor_id = p_provedor_id;
  end if;
  if p_status = 'pago' and prev is distinct from 'pago' then
    update public.negocios
       set plano_status = 'ativo',
           plano_vence_em = greatest(coalesce(plano_vence_em, now()), now()) + interval '33 days'
     where id = p_negocio;
    return 'ativado';
  end if;
  return 'registrado';
end $$;
revoke all on function registrar_pagamento(uuid, text, text, int, text) from public, anon, authenticated;
grant execute on function registrar_pagamento(uuid, text, text, int, text) to service_role;
create extension if not exists pg_cron;
select cron.schedule('vencer-planos', '0 6 * * *', $$
  update public.negocios set plano_status = 'vencido'
   where plano_status = 'ativo' and plano_vence_em is not null and plano_vence_em < now()
$$);

-- ---------- ENDURECIMENTO (passo 10) ----------
-- URLs de imagem só do nosso Storage (evita script injetado)
alter table negocios add constraint capa_url_storage
  check (capa_url is null or capa_url ~ '^https://[a-z0-9-]+\.supabase\.co/storage/v1/object/public/fotos/[A-Za-z0-9._/%-]+$');
alter table fotos add constraint foto_url_storage
  check (url ~ '^https://[a-z0-9-]+\.supabase\.co/storage/v1/object/public/fotos/[A-Za-z0-9._/%-]+$');
-- Bucket: só JPG/PNG/WebP, até 5 MB
update storage.buckets set file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg','image/png','image/webp'] where id = 'fotos';
-- Índices nas chaves estrangeiras
create index avaliacoes_user_idx on avaliacoes (user_id);
create index avaliacoes_negocio_idx on avaliacoes (negocio_id);
create index conversas_cliente_idx on conversas (cliente_id);
create index denuncias_avaliacao_idx on denuncias (avaliacao_id);
create index denuncias_negocio_idx on denuncias (negocio_id);
create index fotos_negocio_idx on fotos (negocio_id);
create index mensagens_remetente_idx on mensagens (remetente_id);
create index pagamentos_negocio_idx on pagamentos (negocio_id);
-- Privilégios mínimos (a RLS continua valendo por cima)
revoke all on categorias, negocios, negocios_publicos, fotos, avaliacoes, pagamentos from anon, authenticated;
grant select on categorias, negocios_publicos, fotos to anon, authenticated;
grant select (id, negocio_id, nota, autor_nome, texto, resposta, criado_em, oculta) on avaliacoes to anon;
grant select (id, nome, categoria_id, cidade, descricao, whatsapp, email, online, capa_url, horario, regiao, plano_status, dono_id)
  on negocios to anon;
grant select on negocios, avaliacoes, pagamentos to authenticated;
grant insert (dono_id, nome, categoria_id, cidade, whatsapp, email) on negocios to authenticated;
grant update (nome, categoria_id, cidade, descricao, whatsapp, email, online, capa_url, horario, regiao) on negocios to authenticated;
grant insert (negocio_id, url, ordem) on fotos to authenticated;
grant delete on fotos to authenticated;
grant insert (negocio_id, user_id, autor_nome, nota, texto) on avaliacoes to authenticated;
grant update (nota, texto) on avaliacoes to authenticated;
grant delete on avaliacoes to authenticated;
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on functions from anon, authenticated;
-- Em nota: as políticas usam (select auth.uid()) para não recalcular a cada linha.

-- ---------- BUSCA PAGINADA (20 por vez) ----------
create extension if not exists unaccent with schema extensions;
create or replace function public.buscar_negocios(
  p_q text default '', p_cat text default null, p_cidade text default null,
  p_min numeric default 0, p_online boolean default false, p_ids uuid[] default null,
  p_ordem text default 'rating', p_limite int default 20, p_inicio int default 0)
returns table (id uuid, nome text, categoria text, cidade text, descricao text, whatsapp text, email text,
               online boolean, capa_url text, nota_media numeric, total_avaliacoes bigint,
               horario text, regiao text, total bigint)
language sql stable security invoker set search_path = public, extensions as $$
  select v.id, v.nome, v.categoria, v.cidade, v.descricao, v.whatsapp, v.email,
         v.online, v.capa_url, v.nota_media, v.total_avaliacoes, v.horario, v.regiao,
         count(*) over () as total
  from public.negocios_publicos v
  where (p_cat is null or v.categoria = p_cat)
    and (p_cidade is null or v.cidade = p_cidade)
    and v.nota_media >= coalesce(p_min, 0)
    and (not coalesce(p_online, false) or v.online)
    and (p_ids is null or v.id = any(p_ids))
    and (coalesce(btrim(p_q), '') = ''
         or unaccent(lower(v.nome || ' ' || v.categoria || ' ' || v.descricao))
            like '%' || unaccent(lower(replace(replace(replace(btrim(p_q), '\', '\\'), '%', '\%'), '_', '\_'))) || '%')
  order by (case when p_ordem = 'name' then v.nome end) asc,
           (case when p_ordem = 'reviews' then v.total_avaliacoes end) desc,
           (case when p_ordem not in ('name', 'reviews') then v.nota_media end) desc,
           v.total_avaliacoes desc, v.nome asc, v.id
  limit least(greatest(coalesce(p_limite, 20), 1), 50)
  offset greatest(coalesce(p_inicio, 0), 0)
$$;
revoke all on function public.buscar_negocios(text, text, text, numeric, boolean, uuid[], text, int, int) from public;
grant execute on function public.buscar_negocios(text, text, text, numeric, boolean, uuid[], text, int, int) to anon, authenticated;
create or replace function public.cidades_ativas() returns setof text
language sql stable security invoker set search_path = public as $$
  select distinct v.cidade from public.negocios_publicos v order by 1 limit 300
$$;
revoke all on function public.cidades_ativas() from public;
grant execute on function public.cidades_ativas() to anon, authenticated;

-- ---------- AVISO DE VENCIMENTO POR E-MAIL ----------
create table public.config_interna (chave text primary key, valor text not null);
alter table public.config_interna enable row level security;
revoke all on public.config_interna from anon, authenticated;
insert into public.config_interna (chave, valor)
values ('cron', replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''));
create table public.avisos_vencimento (
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  vence_em   timestamptz not null,
  enviado_em timestamptz not null default now(),
  primary key (negocio_id, vence_em)
);
alter table public.avisos_vencimento enable row level security;
revoke all on public.avisos_vencimento from anon, authenticated;
create function public.negocios_a_vencer(p_dias int default 5)
returns table (negocio_id uuid, dono_id uuid, nome text, vence_em timestamptz)
language sql security definer set search_path = public as $$
  select n.id, n.dono_id, n.nome, n.plano_vence_em
  from public.negocios n
  where n.plano_status = 'ativo'
    and n.plano_vence_em > now()
    and n.plano_vence_em <= now() + make_interval(days => least(greatest(p_dias, 1), 30))
    and not exists (select 1 from public.avisos_vencimento a where a.negocio_id = n.id and a.vence_em = n.plano_vence_em)
    and not exists (select 1 from public.assinaturas s where s.negocio_id = n.id and s.status = 'authorized')
$$;
revoke all on function public.negocios_a_vencer(int) from public, anon, authenticated;
grant execute on function public.negocios_a_vencer(int) to service_role;
create function public.marcar_aviso(p_negocio uuid, p_vence timestamptz) returns void
language sql security definer set search_path = public as $$
  insert into public.avisos_vencimento (negocio_id, vence_em) values (p_negocio, p_vence) on conflict do nothing
$$;
revoke all on function public.marcar_aviso(uuid, timestamptz) from public, anon, authenticated;
grant execute on function public.marcar_aviso(uuid, timestamptz) to service_role;
create extension if not exists pg_net with schema extensions;
-- Troque a URL pelo endereço do seu projeto.
select cron.schedule('avisar-vencimento', '0 11 * * *', $$
  select net.http_post(
    url := 'https://mhqvjkgtsaqhhbcbkjpg.supabase.co/functions/v1/avisar-vencimento',
    headers := jsonb_build_object('Content-Type', 'application/json',
                 'x-cron-secret', (select valor from public.config_interna where chave = 'cron')),
    body := '{}'::jsonb)
$$);

-- ---------- SUPORTE (chat com a equipe) ----------
-- Para cadastrar quem atende:  insert into public.suporte_admins select id from auth.users where email = 'SEU-EMAIL';
-- (tabelas suporte_admins, suporte_conversas, suporte_mensagens, funcoes sou_suporte/suporte_limite/suporte_depois
--  e a Edge Function avisar-suporte foram criadas pela migracao "suporte_chat")

-- ---------- AUDITORIA DE SEGURANCA (dezembro/2026) ----------
-- Migracoes "seguranca_dono_id_e_limites" e "seguranca_estorno_e_urls":
--   * visitante sem login nao le mais negocios.dono_id
--   * limite por hora (trigger limite_por_hora): mensagens 60, conversas 20, avaliacoes 10, denuncias 20
--   * registrar_pagamento: estorno de pagamento 'pago' retira os 33 dias liberados (plano vira 'vencido' se acabar)
--   * capa_url e fotos.url so aceitam o armazenamento DESTE projeto (mhqvjkgtsaqhhbcbkjpg)
-- (o texto completo das funcoes esta no banco; reexecute a migracao equivalente ao recriar o projeto)

-- ---------- CUPONS DE DIAS GRATIS ----------
-- Tabelas cupons, cupons_usos (1 cupom por negocio), cupons_tentativas (bloqueia apos 5 erros por hora)
-- e funcao resgatar_cupom(codigo) para usuarios logados (migracao "cupons_dias_gratis").
-- Criar um cupom (30 dias, 50 usos, vale ate 31/12/2027):
--   insert into public.cupons(codigo, dias, usos_max, expira_em) values ('BEMVINDO30', 30, 50, '2027-12-31');
-- Desativar:   update public.cupons set ativo = false where codigo = 'BEMVINDO30';
-- Ver usos:    select codigo, usos, usos_max from public.cupons;

-- ============================================================
-- PAINEL DO ADMINISTRADOR (migração "painel_administrador")
-- Só quem está em suporte_admins (suporte.paginamarela@gmail.com) usa.
-- negocios.suspenso (boolean); tabela admin_log (registro de ações);
-- funções (SECURITY DEFINER, exigem admin_checar()): admin_resumo,
-- admin_negocios, admin_pagamentos, admin_cupons, admin_criar_cupom,
-- admin_cupom_ativo, admin_plano (suspender | reativar | dar_dias).
-- Pagamento e cupom NÃO reativam perfil suspenso.
-- O código completo está na migração aplicada no projeto Supabase.
-- ============================================================

-- ============================================================
-- FOTO DE PERFIL (migração "avatares_bucket")
-- Bucket público "avatares" (1 MB, jpeg/png/webp). Cada usuário só envia
-- e apaga na própria pasta (<uid>/...). O link fica em user_metadata.avatar_url
-- e o site só aceita links desse bucket.
-- ============================================================

-- ============================================================
-- CATEGORIAS NOVAS (total 38): Pedreiro, Gesseiro, Vidraceiro, Serralheiro,
-- Dedetização, Piscineiro, Diarista, Manicure, Massagista, Personal trainer,
-- Fotógrafo, Costureira, Eletrodomésticos, Assistência de celular,
-- Câmeras e alarmes, Cuidador de idosos, Festas e eventos, Lava-rápido.
-- insert into public.categorias(nome,icone) values ('Pedreiro','🧱'), ...
-- ============================================================

-- ============================================================
-- RAMO VENDAS/PROFISSIONAIS (migração "ramo_vendas_produtos")
-- categorias.tipo e negocios.tipo: 'servico' (Profissionais) ou 'produto' (Vendas).
-- Trigger negocios_sincroniza_tipo mantém negocios.tipo = tipo da categoria escolhida.
-- categorias.nome passou a ser único por (nome,tipo), não mais global.
-- Categorias de produto iniciais (editáveis depois): Roupas e acessórios, Alimentos
-- e bebidas, Artesanato, Beleza e cosméticos, Decoração e casa, Eletrônicos,
-- Papelaria e presentes, Pet, Outros.
-- negocios_publicos, buscar_negocios(p_tipo) e cidades_ativas(p_tipo) agora filtram
-- por ramo; default 'servico' para não quebrar chamadas antigas.
-- ============================================================

-- ============================================================
-- PLANO R$ 19,90, 1º MÊS GRÁTIS E CUPOM DE DESCONTO
-- (migrações "plano_1990_mes_gratis_cupom_desconto" e "negocios_publicos_security_invoker")
-- plano_config: preço do plano em centavos (1990). Só o admin altera: admin_preco(p_centavos).
-- preco_base(): preço público (anon/authenticated). preco_plano(negocio): preço com desconto
--   (só service_role, usado pelas Edge Functions criar-pix, criar-assinatura e webhook).
-- meu_preco(): preço do negócio do usuário logado, com o desconto do cupom.
-- Trigger negocios_mes_gratis: todo negócio novo nasce ativo por 30 dias.
-- Política neg_criar: o cliente só escolhe dono_id = ele mesmo; o plano é sempre definido pelo trigger.
-- cupons.tipo: 'dias' (dias grátis) ou 'desconto' (desconto_pct de 1 a 90% no valor do plano,
--   vale em todos os pagamentos do negócio que usou o cupom). Um cupom por negócio.
-- Admin: admin_criar_cupom(codigo,tipo,valor,usos,expira), admin_cupom_editar(codigo,valor,usos),
--   admin_cupons(), admin_cupom_ativo(codigo,ativo).
-- negocios_publicos agora com security_invoker = true (respeita RLS de quem consulta).
-- ============================================================

-- ============================================================
-- SUGESTÕES "Ajude-nos a melhorar" (migração "sugestoes")
-- Tabela sugestoes (nome, contato, texto 5..1000, user_id automático quando logado).
-- Qualquer pessoa pode enviar; ninguém lê pelo site (só o painel do Supabase).
-- Limite: 5 por hora por conta e 30 por hora no total sem login.
-- Gatilho sugestoes_depois chama a Edge Function avisar-suporte (sugestao_id),
-- que manda e-mail para suporte.paginamarela@gmail.com com "responder para" o e-mail da pessoa.
-- ============================================================
-- 14/12: categoria "Gesseiro" removida (não tinha negócios); "Câmeras e alarmes" com ícone 🛡️.
-- 14/12 (migrações "fotos_legenda" e "fotos_leitura_visitante"):
-- fotos.legenda (até 200 caracteres, aceita emojis). Só o dono do negócio altera (política fotos_dono_legenda + grant update(legenda)).
-- Correção: visitantes sem login não conseguiam ler as fotos (a política antiga citava negocios.dono_id,
-- coluna que o visitante não pode ver). Agora: fotos_leitura_visitante (anon, só negócios ativos) e
-- fotos_leitura (authenticated, ativos ou o próprio negócio).
