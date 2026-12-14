-- MODERAÇÃO — rode no SQL Editor do Supabase (painel do projeto). Só você tem acesso.

-- 1) Ver denúncias abertas (mais antigas primeiro), com o texto denunciado
select d.id, d.criado_em, d.tipo, d.motivo, d.detalhe,
       a.texto as avaliacao_texto, a.autor_nome, a.id as avaliacao_id,
       n.nome as negocio, coalesce(d.negocio_id, a.negocio_id) as negocio_id
from denuncias d
left join avaliacoes a on a.id = d.avaliacao_id
left join negocios n on n.id = coalesce(d.negocio_id, a.negocio_id)
where d.status = 'aberta'
order by d.criado_em;

-- 2) Ocultar uma avaliação (some do app e da nota média; dá para desfazer com false)
-- update avaliacoes set oculta = true where id = '<avaliacao_id>';

-- 3) Tirar um perfil do ar (cancelado = não aparece na busca)
-- update negocios set plano_status = 'cancelado' where id = '<negocio_id>';

-- 4) Marcar a denúncia como analisada
-- update denuncias set status = 'analisada' where id = '<denuncia_id>';
