# Exclusão definitiva em todo o aplicativo

## O que encontrei
- Os botões de apagar já usam a exclusão definitiva e mostram confirmação com o nome do item, o que será removido e o que fica guardado. O teste automático criado hoje confirma que nenhum botão de apagar só desativa o item.
- Os 96 produtos desativados vieram da regra antiga. Hoje o botão de apagar produto já remove o item de verdade.
- Dois casos parecidos continuam como estão, porque não são botões de apagar:
  - "Cancelar parcela" de boleto: marca a parcela como cancelada e redistribui os valores. Ela não some.
  - Devolução de venda: encerra o pacote e guarda o registro do dinheiro devolvido.

## O que vou fazer
1. Aplicar no banco a correção de segurança da limpeza do histórico de itens apagados e a limpeza diária de sobras.
2. Apagar os 96 produtos desativados de uma vez e conferir que nenhum ficou.
3. Apagar definitivamente os 32 arquivos sem dono (23 fotos e 9 documentos) e conferir que sumiram.
4. Passar por todas as páginas (Agenda, Clientes, Serviços, Cadastros, Caixa, Financeiro, Produtos, Lembretes, Documentos, Relatórios, Painel do administrador, Configurações) e, em cada botão de apagar, garantir:
   - exclusão definitiva no banco, nunca só desativar;
   - confirmação antes, listando tudo o que será apagado;
   - o item sumindo na hora da tela, em todos os aparelhos.
   Os botões que faltarem serão corrigidos.
5. Ampliar o teste automático para falhar se algum botão de apagar passar a só desativar ou marcar como cancelado.

## Exceções já combinadas, que continuam valendo
- O cadastro de um cliente com histórico só é apagado pela exclusão completa.
- Um pacote com aplicações em aberto, uma compra já em uso e etapas de kit concluídas não são apagados.
- Nesses casos aparece um aviso explicando o motivo.

## Riscos
- Tudo o que for apagado não tem volta.
- Se o banco continuar fora do ar, os passos 1 a 3 ficam para quando ele responder.

## Detalhes técnicos
- Migração já preparada: `purge_audit_for_deleted` com `CASE` fixo, sem `EXECUTE format`; `purge_orphan_rows()` só para `service_role`. Depois, marcar o finding como corrigido.
- Produtos: `bulk_delete_items('product', ids)` para `products where is_active=false`.
- Arquivos: remover pela API de Storage os 32 caminhos sem linha em `treatment_photos`/`client_documents` e conferir com uma listagem.
- Auditoria das exclusões: varrer `useMutation` de delete em `src/hooks` e `src/pages`, conferir `.delete()`/RPC `*_full`, a confirmação compartilhada e `invalidateQueries`/Realtime.
- Teste: estender `src/test/hard-delete-no-soft-delete.test.ts` a mutações chamadas `delete*` que fazem `update`.
