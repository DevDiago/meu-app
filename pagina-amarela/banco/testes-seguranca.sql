-- TESTES DE SEGURANÇA DO BANCO — rode no SQL Editor do Supabase.
-- Não deixa nada gravado: no fim ele "dá erro de propósito" com o relatório e desfaz tudo.
-- Resultado esperado: "RESULTADO: 0 FALHAS". Cada item ruim aparece como FALHA:...
do $$
declare a record; b record; nu uuid := gen_random_uuid(); n int; r text := ''; f int := 0; ok boolean; rid uuid; cid uuid; x text; v1 timestamptz; v2 timestamptz;
begin
  select id nid, dono_id uid into a from negocios where plano_status='ativo' order by criado_em limit 1;
  select id nid, dono_id uid into b from negocios where id<>a.nid and plano_status='ativo' order by criado_em limit 1;

  -- ===== visitante (anon) =====
  set local role anon;
  select count(*) into n from negocios_publicos; r:=r||case when n>0 then 'ok:anon_ve_vista; ' else 'FALHA:anon_ve_vista; ' end;
  begin perform 1 from pagamentos; r:=r||'FALHA:anon_le_pagamentos; '; exception when insufficient_privilege then r:=r||'ok:anon_nao_le_pagamentos; '; end;
  begin perform 1 from denuncias;  r:=r||'FALHA:anon_le_denuncias; ';  exception when insufficient_privilege then r:=r||'ok:anon_nao_le_denuncias; '; end;
  begin perform 1 from eventos;    r:=r||'FALHA:anon_le_eventos; ';    exception when insufficient_privilege then r:=r||'ok:anon_nao_le_eventos; '; end;
  begin perform 1 from conversas;  r:=r||'FALHA:anon_le_conversas; ';  exception when insufficient_privilege then r:=r||'ok:anon_nao_le_conversas; '; end;
  begin insert into negocios(dono_id,nome,categoria_id,cidade,whatsapp,email) values (gen_random_uuid(),'X',1,'Y','11999999999','a@b.c'); r:=r||'FALHA:anon_cria_negocio; '; exception when others then r:=r||'ok:anon_nao_cria_negocio; '; end;
  begin perform registrar_pagamento(a.nid,'x','y',1,'pago'); r:=r||'FALHA:anon_chama_registrar_pagamento; '; exception when insufficient_privilege then r:=r||'ok:anon_nao_registra_pagamento; '; end;
  select count(*) into n from fotos; r:=r||'ok:anon_le_fotos; ';
  select count(*) into n from avaliacoes; r:=r||case when n>0 then 'ok:anon_ve_avaliacoes; ' else 'FALHA:anon_ve_avaliacoes; ' end;
  begin perform plano_vence_em from negocios; r:=r||'FALHA:anon_le_vencimento; '; exception when insufficient_privilege then r:=r||'ok:anon_nao_le_vencimento; '; end;
  begin perform user_id from avaliacoes; r:=r||'FALHA:anon_le_user_id_avaliacao; '; exception when insufficient_privilege then r:=r||'ok:anon_nao_le_user_id_avaliacao; '; end;
  begin truncate table avaliacoes; r:=r||'FALHA:anon_trunca; '; exception when insufficient_privilege then r:=r||'ok:anon_nao_trunca; '; end;
  reset role;

  -- ===== cadastro novo: só os campos permitidos, plano nasce pendente =====
  insert into auth.users(id,email) values (nu,'novo@seed.invalid');
  perform set_config('request.jwt.claims', json_build_object('sub',nu,'role','authenticated')::text, true);
  set local role authenticated;
  begin insert into negocios(dono_id,nome,categoria_id,cidade,whatsapp,email,plano_status) values (nu,'Novo',1,'Campinas','19999990000','novo@seed.invalid','ativo'); r:=r||'FALHA:cadastro_ja_ativo; '; exception when insufficient_privilege then r:=r||'ok:cadastro_nao_define_plano; '; end;
  insert into negocios(dono_id,nome,categoria_id,cidade,whatsapp,email) values (nu,'Novo',1,'Campinas','19999990000','novo@seed.invalid');
  select count(*) into n from negocios where dono_id=nu and plano_status='pendente'; r:=r||case when n=1 then 'ok:cadastro_nasce_pendente; ' else 'FALHA:cadastro_pendente; ' end;
  select count(*) into n from negocios_publicos where nome='Novo'; r:=r||case when n=0 then 'ok:pendente_fora_da_busca; ' else 'FALHA:pendente_na_busca; ' end;
  begin insert into negocios(dono_id,nome,categoria_id,cidade,whatsapp,email) values (a.uid,'Outro',1,'X','19999990000','x@y.z'); r:=r||'FALHA:cadastra_em_nome_de_outro; '; exception when others then r:=r||'ok:cadastro_em_nome_de_outro_bloqueado; '; end;
  reset role;

  -- ===== dono edita o próprio perfil; não edita o de outro; não mexe em plano =====
  perform set_config('request.jwt.claims', json_build_object('sub',a.uid,'role','authenticated')::text, true);
  set local role authenticated;
  update negocios set horario='Seg a sex, 08:00 às 18:00' where id=a.nid; get diagnostics n=row_count; r:=r||case when n=1 then 'ok:dono_edita_proprio; ' else 'FALHA:dono_edita_proprio; ' end;
  update negocios set horario='hack' where id=b.nid; get diagnostics n=row_count; r:=r||case when n=0 then 'ok:nao_edita_de_outro; ' else 'FALHA:edita_de_outro; ' end;
  begin update negocios set plano_status='ativo' where id=a.nid; r:=r||'FALHA:dono_muda_plano; '; exception when insufficient_privilege then r:=r||'ok:dono_nao_muda_plano; '; end;
  begin update negocios set plano_vence_em=now()+interval '999 days' where id=a.nid; r:=r||'FALHA:dono_muda_vencimento; '; exception when insufficient_privilege then r:=r||'ok:dono_nao_muda_vencimento; '; end;
  begin update negocios set dono_id=b.uid where id=a.nid; r:=r||'FALHA:dono_troca_dono; '; exception when insufficient_privilege then r:=r||'ok:dono_nao_troca_dono; '; end;
  begin update negocios set capa_url='x" onerror="alert(1)' where id=a.nid; r:=r||'FALHA:capa_maliciosa_aceita; '; exception when check_violation then r:=r||'ok:capa_maliciosa_recusada; '; end;
  begin insert into fotos(negocio_id,url) values (a.nid,'javascript:alert(1)'); r:=r||'FALHA:foto_maliciosa_aceita; '; exception when check_violation then r:=r||'ok:foto_maliciosa_recusada; '; end;
  begin insert into pagamentos(negocio_id,provedor,provedor_id,status) values (a.nid,'x','y','pago'); r:=r||'FALHA:dono_cria_pagamento; '; exception when others then r:=r||'ok:dono_nao_cria_pagamento; '; end;
  begin insert into fotos(negocio_id,url) values (b.nid,'https://x.supabase.co/storage/v1/object/public/fotos/a.jpg'); r:=r||'FALHA:foto_em_negocio_alheio; '; exception when others then r:=r||'ok:foto_alheia_bloqueada; '; end;

  -- ===== limite de 30 fotos =====
  insert into fotos(negocio_id,url) select a.nid,'https://x.supabase.co/storage/v1/object/public/fotos/'||g||'.jpg' from generate_series(1,30) g;
  begin insert into fotos(negocio_id,url) values (a.nid,'https://x.supabase.co/storage/v1/object/public/fotos/31.jpg'); r:=r||'FALHA:31a_foto_aceita; '; exception when others then r:=r||'ok:31a_foto_recusada; '; end;

  -- ===== storage: só a própria pasta =====
  begin insert into storage.objects(bucket_id,name,owner) values ('fotos',a.uid||'/t.jpg',a.uid); r:=r||'ok:storage_pasta_propria; '; exception when others then r:=r||'FALHA:storage_pasta_propria('||sqlerrm||'); '; end;
  begin insert into storage.objects(bucket_id,name,owner) values ('fotos',b.uid||'/t.jpg',a.uid); r:=r||'FALHA:storage_pasta_alheia; '; exception when others then r:=r||'ok:storage_pasta_alheia_bloqueada; '; end;
  reset role;
  select (file_size_limit=5242880 and allowed_mime_types @> array['image/jpeg'] and not allowed_mime_types @> array['image/svg+xml']) into ok from storage.buckets where id='fotos';
  r:=r||case when ok then 'ok:bucket_limites; ' else 'FALHA:bucket_limites; ' end;

  -- ===== cliente: avaliação, resposta, denúncia, chat =====
  perform set_config('request.jwt.claims', json_build_object('sub',b.uid,'role','authenticated')::text, true);
  set local role authenticated;
  insert into avaliacoes(negocio_id,user_id,autor_nome,nota,texto) values (a.nid,b.uid,'Cli',5,'ok') returning id into rid;
  begin insert into avaliacoes(negocio_id,user_id,autor_nome,nota,texto) values (a.nid,b.uid,'Cli',4,'dup'); r:=r||'FALHA:avaliacao_duplicada; '; exception when unique_violation then r:=r||'ok:avaliacao_duplicada_bloqueada; '; end;
  begin insert into avaliacoes(negocio_id,user_id,autor_nome,nota,texto) values (b.nid,b.uid,'Eu',5,'meu'); r:=r||'FALHA:auto_avaliacao; '; exception when others then r:=r||'ok:auto_avaliacao_bloqueada; '; end;
  begin update avaliacoes set resposta='forjada' where id=rid; r:=r||'FALHA:cliente_forja_resposta; '; exception when insufficient_privilege then r:=r||'ok:cliente_nao_forja_resposta; '; end;
  begin update avaliacoes set oculta=true where id=rid; r:=r||'FALHA:cliente_oculta; '; exception when insufficient_privilege then r:=r||'ok:cliente_nao_oculta; '; end;
  begin perform responder_avaliacao(rid,'eu respondo'); r:=r||'FALHA:nao_dono_responde; '; exception when insufficient_privilege then r:=r||'ok:so_dono_responde; '; end;
  insert into denuncias(tipo,avaliacao_id,motivo) values ('avaliacao',rid,'spam');
  begin insert into denuncias(tipo,avaliacao_id,motivo) values ('avaliacao',rid,'spam'); r:=r||'FALHA:denuncia_duplicada; '; exception when unique_violation then r:=r||'ok:denuncia_duplicada_bloqueada; '; end;
  begin insert into denuncias(tipo,negocio_id,motivo,denunciante_id) values ('perfil',a.nid,'spam',a.uid); r:=r||'FALHA:denuncia_em_nome_de_outro; '; exception when others then r:=r||'ok:denuncia_em_nome_de_outro_bloqueada; '; end;
  insert into conversas(negocio_id,cliente_nome) values (a.nid,'Cli') returning id into cid;
  begin insert into conversas(negocio_id,cliente_nome) values (b.nid,'Eu'); r:=r||'FALHA:conversa_com_si_mesmo; '; exception when others then r:=r||'ok:conversa_propria_bloqueada; '; end;
  insert into mensagens(conversa_id,texto) values (cid,'Oi');
  begin insert into mensagens(conversa_id,texto,remetente_id) values (cid,'forjada',a.uid); r:=r||'FALHA:remetente_forjado; '; exception when insufficient_privilege then r:=r||'ok:remetente_forjado_bloqueado; '; end;
  begin insert into eventos(negocio_id,tipo,criado_em) values (a.nid,'view','2000-01-01'); r:=r||'FALHA:evento_data_forjada; '; exception when insufficient_privilege then r:=r||'ok:evento_data_forjada_bloqueada; '; end;
  perform set_config('request.jwt.claims', json_build_object('sub',gen_random_uuid(),'role','authenticated')::text, true);
  select count(*) into n from conversas; r:=r||case when n=0 then 'ok:intruso_nao_ve_conversas; ' else 'FALHA:intruso_ve_conversas; ' end;
  select count(*) into n from mensagens; r:=r||case when n=0 then 'ok:intruso_nao_ve_mensagens; ' else 'FALHA:intruso_ve_mensagens; ' end;
  select count(*) into n from denuncias; r:=r||case when n=0 then 'ok:intruso_nao_ve_denuncias; ' else 'FALHA:intruso_ve_denuncias; ' end;
  begin insert into mensagens(conversa_id,texto) values (cid,'invasão'); r:=r||'FALHA:intruso_envia_mensagem; '; exception when others then r:=r||'ok:intruso_nao_envia; '; end;
  select coalesce(sum(total),0) into n from meus_numeros(30); r:=r||case when n=0 then 'ok:intruso_nao_ve_numeros; ' else 'FALHA:intruso_ve_numeros; ' end;
  reset role;

  -- ===== pagamento em modo de teste e vencimento =====
  update negocios set plano_status='pendente', plano_vence_em=null where id=a.nid;
  x := registrar_pagamento(a.nid,'mercadopago','teste-1',2990,'pago');
  select plano_status, plano_vence_em into x, v1 from negocios where id=a.nid;
  r:=r||case when x='ativo' and round(extract(epoch from v1-now())/86400)=33 then 'ok:pagamento_ativa_por_33_dias; ' else 'FALHA:pagamento_ativa; ' end;
  perform registrar_pagamento(a.nid,'mercadopago','teste-1',2990,'pago');
  select plano_vence_em into v2 from negocios where id=a.nid;
  r:=r||case when v1=v2 then 'ok:pagamento_repetido_nao_estende; ' else 'FALHA:pagamento_repetido_estende; ' end;
  update negocios set plano_vence_em=now()-interval '1 day' where id=a.nid;
  update negocios set plano_status='vencido' where plano_status='ativo' and plano_vence_em is not null and plano_vence_em < now();
  select count(*) into n from negocios_publicos where id=a.nid;
  r:=r||case when n=0 then 'ok:vencido_sai_da_busca; ' else 'FALHA:vencido_continua_na_busca; ' end;
  select count(*) into n from cron.job where jobname='vencer-planos';
  r:=r||case when n=1 then 'ok:rotina_diaria_agendada; ' else 'FALHA:rotina_diaria; ' end;

  f := (length(r) - length(replace(r,'FALHA','')))/5;
  raise exception 'RESULTADO: % FALHAS | %', f, r;
end $$;
