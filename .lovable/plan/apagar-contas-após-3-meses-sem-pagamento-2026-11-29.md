# Apagar contas após 3 meses sem pagamento

## Como funciona hoje
- Quando uma cobrança falha, a conta tem 2 dias de tolerância. Depois disso, o acesso é suspenso e nenhum dado é apagado.
- Hoje existe exclusão completa de conta só quando a própria dona pede ou quando o administrador apaga.

## Nova regra
- A contagem de 3 meses (90 dias) começa no dia em que a conta foi suspensa por falta de pagamento.
- Se a conta pagar em qualquer momento antes do fim do prazo, a contagem é zerada e nada é apagado.
- Ao fim dos 90 dias, apagar definitivamente:
  - todos os dados da conta: clientes, agenda, pacotes, vendas, caixa, financeiro, produtos, documentos, fichas, lembretes, mensagens e auditoria;
  - as fotos e os arquivos;
  - os profissionais da equipe e o próprio login.
- Também vale para conta com assinatura cancelada ou teste grátis vencido sem pagamento, contando da data em que o acesso foi bloqueado.

## Avisos antes de apagar
- Por e-mail e no aplicativo, quando a pessoa entrar: 30 dias, 7 dias e 1 dia antes.
- Os avisos informam a data exata da exclusão e que ela não tem volta.
- A mensagem atual "suspenso sem perda de dados" passa a citar o prazo de 90 dias.

## Painel do administrador
- Lista das contas na fila de exclusão, com a data prevista para cada uma.
- Botão "Adiar 30 dias" para um caso especial.

## Segurança
- Nunca apaga uma conta com pagamento confirmado, mesmo que exista uma cobrança antiga em aberto. A situação é conferida de novo na hora de apagar.
- Nunca apaga contas de teste nem de super administrador.
- Fica guardado só um registro mínimo: e-mail resumido, data e motivo "falta de pagamento". O mesmo e-mail pode voltar e criar uma nova conta.

## Detalhes técnicos
- `account_subscriptions`: novos campos `purge_scheduled_at` (suspensão + 90 dias), `purge_postponed_until` e `purge_warnings_sent` (jsonb).
  - Preenchidos onde a conta é suspensa (`suspend_overdue_subscriptions`, cancelamento, teste vencido).
  - Zerados no pagamento confirmado em `asaas-webhook`.
- Nova Edge Function `purge-unpaid-accounts`, protegida por `CRON_SECRET`, em um cron diário (1 execução por dia, às 4h de Brasília). Ela:
  - envia os avisos idempotentes de 30, 7 e 1 dia;
  - apaga as contas vencidas, no máximo 5 por execução, reutilizando o fluxo de `delete-my-account`: `super_admin_purge_owner_data`, fila `storage_cleanup_jobs`, exclusão dos usuários do Auth e registro em `deleted_account_blocklist` com motivo `unpaid_90d`, sem bloquear um novo cadastro.
- Antes de apagar: reler o status com bloqueio de linha e consultar o Asaas para confirmar que não há pagamento recebido.
- Testes: cálculo da data, zerar ao pagar, adiar, não apagar conta paga ou isenta.
- Memória: a regra "suspensão sem apagar dados" passa a ser "suspensão; exclusão definitiva após 90 dias".
