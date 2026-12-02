# Apagar profissional com escolha: apagar tudo ou manter cadastros

## O que muda para o administrador
Ao clicar em apagar um profissional, abre uma janela que mostra o nome dele e quantos itens estão ligados a ele: agendamentos, clientes, serviços, pacotes, kits, documentos e lançamentos financeiros. O administrador escolhe uma das duas opções:

1. **Apagar tudo** – apaga o profissional e, definitivamente, os agendamentos, clientes, serviços, pacotes, kits, documentos (com arquivos e fotos) e lançamentos ligados a ele. A janela avisa em destaque que não dá para desfazer e pede para digitar `EXCLUIR`.
2. **Manter os cadastros** – apaga só o profissional. Agendamentos, clientes, serviços, pacotes, kits e documentos continuam no app, sem profissional vinculado, para depois serem atribuídos a outra pessoa.

Só administradores veem e usam essa opção.

## Ordem de trabalho
1. Descobrir por que a exclusão falhou: hoje a função do banco já deveria desvincular os agendamentos, então verifico qual regra do banco bloqueou (por exemplo, sessões de pacote ou itens que exigem profissional) e corrijo na opção "Manter".
2. Criar a contagem de itens ligados ao profissional para mostrar na janela.
3. Criar a opção "Apagar tudo" no banco, numa única operação: reaproveita as exclusões completas que já existem para agendamentos, clientes, serviços, pacotes e documentos, para que nada fique pela metade.
4. Nova janela de confirmação com as duas opções na tela de Profissionais.
5. Testes automáticos das duas opções, sem apagar dados reais.

## Detalhes técnicos
- `force_delete_professional(_professional_id, _mode text)` com `_mode in ('detach','purge')`; verifica admin e a conta dona (`current_account_owner_id`).
- `detach`: mantém os UPDATE ... SET NULL atuais e cobre também `package_appointments`, `package_template_steps`, `services.service_components` (profissional por etapa de kit) e colunas NOT NULL que hoje bloqueiam.
- `purge`: clientes considerados "do profissional" = `clients.assigned_professional_id` ou criados por ele; usa `force_delete_client`, `delete_appointment_cascade`, `delete_service_full`, exclusão de pacotes e de documentos; arquivos saem pela fila `storage_cleanup_jobs`.
- Nova RPC `professional_deletion_impact(_professional_id)` retorna as contagens.
- Frontend: `ManageProfessionalsDialog.tsx` usa novo diálogo de escolha; invalida caches de agenda, clientes, serviços, pacotes e financeiro.
