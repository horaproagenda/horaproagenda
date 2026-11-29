# Parar de guardar registros de acesso e histórico de alterações

## O que muda para você
- Painel do administrador: a lista de registros de acesso (entradas, saídas e ações dos usuários) sai da tela.
- Detalhes do atendimento: sai o histórico de quem alterou o quê. Pagamentos, caixa e créditos daquele atendimento continuam aparecendo, porque vêm dos próprios lançamentos.
- O aplicativo para de gravar esses registros e apaga de vez todos os que já existem.

## O que continua guardado
Estes registros fazem parte do funcionamento, então ficam:
- controle das sessões de pacotes: impede sessões duplicadas;
- histórico das parcelas de boleto e dos pagamentos da assinatura: confere valores e cobranças;
- movimentações de estoque dos produtos: mantém o estoque certo.

## Riscos
- Não vai mais dar para saber quem apagou ou alterou um agendamento, um cadastro ou um valor, nem quem entrou no aplicativo e quando.
- Essa regra vem no lugar da exigência antiga, nas regras do projeto, de registrar toda ação. A mudança é anotada para não voltar.
- Os registros apagados não têm volta.

## Detalhes técnicos
- Migração:
  - remover os gatilhos que gravam em `audit_logs` / `audit_log` (`audit_trigger_function` e afins);
  - trocar `purge_audit_for_deleted` por uma função vazia, o que também resolve o aviso de segurança pendente;
  - apagar as linhas de `access_logs`, `audit_logs` e `audit_log` e depois remover essas tabelas;
  - limpar a referência em `bulk_delete_items`.
- Frontend:
  - remover `useLogAccess` e suas chamadas (App, Agenda, useAppointments), `AccessLogsTable`, a aba e a consulta de acessos em `AdminPanel.tsx` e `useAuditLogs`;
  - tirar a parte de `audit_logs` da linha do tempo em `AppointmentDetailDialog.tsx` e `audit_logs` de `useGlobalRefresh`.
- Edge Functions: remover as gravações de log em process-payment, reverse-payment, stripe-webhook, admin-create-professional e notify-stock-alerts.
- Ajustar o teste `visibility-audit-action` e adicionar um teste que falha se o código voltar a gravar em `access_logs` ou `audit_logs`.
- Atualizar AGENTS.md (substituir a regra de auditoria) e a memória "Audit & RBAC".
- Tudo depende de o banco estar respondendo. Se ele cair, a parte do aplicativo fica pronta e a do banco fica pendente.
