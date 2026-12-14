# Passo 9 — Configurar o Mercado Pago (faça uma vez)

## 1. No Mercado Pago (mercadopago.com.br/developers)
1. Entre em **Suas integrações** e crie uma aplicação (tipo: pagamentos online / assinaturas).
2. Em **Credenciais de produção**, copie o **Access Token** (começa com `APP_USR-`).
   Nunca cole esse código no chat nem no código do site.
3. Em **Webhooks → Configurar notificações → modo de produção**:
   - URL: `https://mhqvjkgtsaqhhbcbkjpg.supabase.co/functions/v1/webhook-mercadopago`
   - Eventos: marque **Planos e assinaturas** (assinatura e pagamento recorrente).
   - Salve e copie a **assinatura secreta** (chave do webhook).

## 2. No Supabase (Edge Functions → Secrets)
Crie 3 segredos:
| Nome | Valor |
|---|---|
| `MP_ACCESS_TOKEN` | o Access Token de produção |
| `MP_WEBHOOK_SECRET` | a assinatura secreta do webhook |
| `SITE_URL` | o endereço público do app (ex.: `https://paginaamarela.com.br`) |

## 3. Primeiro teste (com dinheiro real, no valor do plano — depois dá para cancelar/estornar)
1. Cadastre um negócio de teste com outro e-mail e entre no painel.
2. Toque em **Assinar com Mercado Pago** e pague.
3. Volte ao app: o plano deve ativar sozinho em até 1–2 minutos.
4. Confira no Supabase: tabela `pagamentos` (status `pago`) e `negocios.plano_status = 'ativo'`.

## Como funciona
- **Ativação:** só o webhook ativa o plano, depois de conferir a assinatura do Mercado Pago e consultar o pagamento direto na API deles.
- **Validade:** cada pagamento aprovado vale 1 mês + 3 dias de tolerância.
- **Vencimento:** todo dia às 03:00 (Brasília) planos vencidos viram `vencido` e saem da busca.
- **Cancelar:** o profissional cancela a assinatura na conta do Mercado Pago; o perfil continua até o fim do período já pago.
- **Atenção:** o pagador precisa usar no Mercado Pago o mesmo e-mail da conta no app.
