-- Apaga os dados de teste criados por seed-dados-teste.sql.
-- Negócios, fotos e avaliações saem junto (on delete cascade). Não toca em contas reais.
delete from auth.users where email like '%@seed.invalid';
