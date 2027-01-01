# Testes e reprodução

No Windows x64, use o executável compilado por scripts/build.ps1. Os testes de integração exigem Node 24 e Chrome. O Node serve apenas de harness e para o build da interface. Execute na raiz.

```powershell
.\conductor.exe stop
# Aguarde o encerramento dos coletores
.\scripts\test.ps1 -Http
node tests/startup.mjs
.\INICIAR-CONDUCTOR.bat
Push-Location ui
node verify.mjs
Pop-Location
```

O teste HTTP precisa da porta 47631 livre. Para só executar os testes de domínio e integração sem servidor temporário, omita -Http. A suíte cria novas pastas no diretório temporário e nunca provoca falhas nos projetos monitorados. Os diretórios de fixture ficam disponíveis para diagnóstico. O teste de startup usa o índice real em leitura pelo navegador e inicia o coletor habitual. O filtro final dessa prova pressupõe a presença da galeria RAIN-PERSONAGENS. A aplicação não depende dela.

## Resultado registrado em 01/01/2027

| Ensaio | Resultado |
|---|---|
| blood check, build --release e UI TypeScript/Vite | Sucesso |
| blood test | 5 de 5, argumentos, status Git, classificação, identificadores e CPU ausente |
| blood lint | Três avisos consultivos swappable_str_params em diagnose, read_config e observe |
| tests/integration.mjs | Git real de fixture com staging, não rastreados, worktree, repositório incompleto, junction cíclica, caminhos com espaço, apóstrofo e Unicode |
| Documentos e banco | ID curto aninhado, dados malformados, ausência de telemetria, checkpoint, retomada, integridade, migração 2 para 3, backup criado e restauração de relatos sem duplicação |
| MCP | Descoberta moderna, initialize legado, notificações sem saída, versão recusada, dez ferramentas em leitura, dezesseis com escrita e bloqueio entre proprietários |
| HTTP e navegador de fixture | Origem ausente recusada, escrita válida, alteração em um projeto sem reindexar o outro, HTML sem prévia, criação de operação, leitura de marco, reserva e liberação pelo painel |
| tests/queue.mjs | Três clientes, término abrupto do wrapper, recuperação, dois compartilhados, exclusivo enfileirado, heartbeat, TTL e liberação |
| ui/verify.mjs | Dez telas, Ctrl+K, 1366×768, 1920×1080 e 2560×1440, sem erros JS ou overflow horizontal da página |
| Skill | quick_validate.py passou |

No teste final da fila, os intervalos medidos relativos ao primeiro início foram 0–461 ms, 757–1209 ms e 1571–2028 ms. Cada processo escreveu uma marca de início e fim fora do repositório. A suíte verifica o pareamento, a duração mínima e os estados no banco. A primeira tentativa de recuperação revelou que GetProcessTimes isolado ainda pode responder para um processo encerrado. Foi acrescentada verificação de sinalização do handle e acompanhamento do ID e início do filho direto.

Pendências de teste incluem negação explícita por ACL, saturação do buffer de notificações, perda de energia, suspensão prolongada, medidas por vários dias, bloqueio por processo externo em máquina isolada, diferentes drivers e clientes MCP reais. A validação de processos em produção foi observacional.
