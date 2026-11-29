# Exclusão completa, exclusão em lote e limpeza de arquivos

Objetivo: apagar de verdade, em uma única operação no banco (tudo ou nada), os itens de Caixa, Boletos, Serviços e Agenda; permitir selecionar vários itens e apagar de uma vez em Caixa, Boletos, Serviços, Agenda, Produtos, Clientes e Contas; e remover automaticamente os arquivos que ficam sem dono quando um cliente ou uma conta é apagado.

Regras mantidas (já combinadas): apaga o item, o que depende só dele, os arquivos e a auditoria dele. Continuam bloqueados: apagar só o cadastro de cliente com histórico, pacote com aplicações abertas, compra já em uso e etapas de kit concluídas. Nada de outras contas ou compartilhado em uso é apagado. Nenhum dado real será apagado para testar.

## 1. Exclusão completa (uma operação por item)

- Caixa: apagar um movimento remove o lançamento financeiro ligado, as parcelas e atualiza o saldo do caixa. Apagar um caixa fechado remove seus movimentos e lançamentos; caixa aberto pede para fechar antes.
- Boletos: apagar uma parcela ou o carnê inteiro remove parcelas, lançamentos e registros do boleto. Parcela já paga mostra aviso e só sai junto com o carnê.
- Serviços: apaga o serviço, preços, comissões, vínculos de produtos e etapas de kit. Atendimentos antigos ficam com o nome do serviço guardado. Serviço com agendamentos futuros: a confirmação lista quantos e pede para remarcar ou apagar antes.
- Agenda: apagar atendimento remove lembretes, itens extras, consumo de produto, comissão pendente e lançamento ligado; sessão de pacote volta a ficar disponível.

## 2. Exclusão em lote

Em cada tabela/lista: caixa de seleção por linha, "selecionar todos os filtrados" e botão "Excluir selecionados (N)".
A confirmação mostra a lista dos nomes (até 10 + "e mais N"), o que será removido junto e o que será preservado; exige digitar EXCLUIR quando passar de 10 itens.
O servidor processa item por item usando as mesmas regras do item único; os bloqueados não impedem os demais, e no fim aparece o resumo "X apagados, Y bloqueados (motivo)".
Telas: Caixa, Boletos, Serviços, Agenda (lista do dia/semana), Produtos, Clientes, Contas a Pagar/Receber.

## 3. Limpeza automática de arquivos

- Cliente apagado: fotos, documentos, PDFs e anexos de fichas entram numa fila de limpeza no mesmo momento da exclusão; um processo no servidor apaga os arquivos e marca como concluído, com novas tentativas em caso de falha.
- Conta apagada (pelo titular ou pelo administrador): todos os arquivos da conta entram na fila antes de apagar os dados.
- Conferência diária de arquivos sem dono (uma vez por dia, de madrugada) como garantia.
- Confirmação antes: a tela de excluir cliente/conta informa quantos arquivos serão apagados.

## Detalhes técnicos

- Novas RPCs SECURITY INVOKER com checagem de permissão e lock: `delete_cash_transaction_full`, `delete_cash_register_full`, `delete_boleto_full(installment|carnê)`, `delete_service_full`, `delete_appointment_full` (reaproveitando `delete_appointment_cascade`), e `bulk_delete(entity, ids[], request_id)` retornando `{deleted[], blocked[{id,reason}]}`; limite de 500 ids por chamada. Auditoria do item apagada na mesma transação.
- Tabela `storage_cleanup_jobs` (bucket, path, account_owner_id, status, attempts, last_error) com GRANT só a service_role e RLS; preenchida por trigger/RPC antes do DELETE, a partir dos caminhos já gravados.
- Edge Function `process-storage-cleanup` (service role), chamada logo após a exclusão e por um pg_cron diário (1 execução/dia) para pendentes e reconciliação de órfãos; `delete-my-account` e `admin-delete-user` passam a enfileirar e aguardar.
- Frontend: hook `useBulkSelection`, componente `BulkDeleteBar` + reaproveitar o diálogo de confirmação existente; invalidar caches das listas e remover itens do cache persistido.
- Testes: unitários do resumo/seleção, smoke com dados descartáveis da conta de testes para cada RPC e para a fila de limpeza; atualizar roadmap.md e AGENTS.md.
