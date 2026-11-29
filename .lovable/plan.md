# Apagar produtos desativados e garantir exclusão definitiva

## 1. Apagar os produtos desativados
- Hoje existem 96 produtos desativados, todos da mesma conta (eram 93 na última contagem).
- Apagar todos de uma vez com a mesma regra do botão de apagar produto: somem o produto, as compras, os ciclos de uso, o consumo e os vínculos com serviços e pacotes. Atendimentos e vendas antigas continuam com o nome do produto guardado.
- Produtos que o banco não deixar apagar ficam onde estão, e o motivo de cada um aparece no resumo.
- Na tela Produtos, um novo filtro "Desativados" com o botão "Apagar todos os desativados". Ele usa a confirmação de digitar EXCLUIR, para esse caso não se repetir no futuro.

## 2. Ferramentas para exclusão definitiva
- Um teste automático que falha se algum botão de apagar só "desativar" ou "cancelar" o item em vez de removê-lo. As exceções já combinadas continuam valendo.
- Limpeza diária (uma vez por dia, de madrugada, junto com a revisão de arquivos), que apaga só o que ficou órfão:
  - vínculos de serviço ou pacote que apontam para itens que não existem mais;
  - lembretes e avisos de atendimentos já apagados;
  - entradas antigas e concluídas da fila de limpeza de arquivos.
- Nenhum dado em uso é apagado. Os 32 arquivos antigos sem dono continuam guardados até você responder a pergunta sobre eles.

## Detalhes técnicos
- Apagar os desativados: `bulk_delete_items('product', ids)` com os ids de `products where is_active=false`, executado no banco; depois contar os que sobraram.
- Frontend: opção `inactive` no filtro de status de `Produtos.tsx` mais o `BulkDeleteBar` com todos os desativados filtrados.
- Função `purge_orphan_rows()` (SECURITY DEFINER, só service_role), chamada pelo cron diário que já existe, dentro de `process-storage-cleanup`.
- Teste de regressão: procurar `update(...is_active: false)` nos caminhos de exclusão.
- Atualizar roadmap.md e AGENTS.md.
