-- Correção aplicada em 14/12/2026 (migração "eventos_registro_visitante").
-- Problema: visitantes sem login não podem ler negocios.dono_id (proteção de propósito),
-- então a regra única de gravação de eventos (visitas e cliques) falhava com
-- "permission denied for table negocios" e as estatísticas não eram salvas.
-- Solução: duas regras. Visitante só confere se o negócio está ativo; quem fez login
-- também confere que não é o próprio dono (para o dono não inflar as próprias estatísticas).
drop policy if exists ev_registrar on public.eventos;
create policy ev_registrar_visitante on public.eventos for insert to anon
  with check (exists (select 1 from public.negocios n
                      where n.id = eventos.negocio_id and n.plano_status = 'ativo'));
create policy ev_registrar on public.eventos for insert to authenticated
  with check (exists (select 1 from public.negocios n
                      where n.id = eventos.negocio_id and n.plano_status = 'ativo'
                        and n.dono_id is distinct from (select auth.uid())));
