# Desempenho observado

Medições locais em 01/01/2027, Windows 11 x64, 16 processadores lógicos e aproximadamente 31,9 GiB físicos. Havia outros desenvolvimentos ativos. Valores pontuais, sem garantia de carga futura.

## Carga e latência

A primeira indexação completa no binário de desenvolvimento levou 137,576 s para 153 diretórios de projeto. Um refresh da pasta do Conductor no release levou 250 ms incluindo inicialização da CLI, Git e gravação. O observador roda em outro processo. Nenhuma dessas operações integra a atualização normal do navegador.

tests/startup.mjs mediu 57 ms até o servidor sinalizar disponibilidade e 309 ms desde o lançamento do EXE até uma tabela com dados e métricas no Chrome já iniciado, em 2560×1440. Índice persistente. Abertura do navegador padrão, npm e primeira compilação ficam fora dessa medida.

Em uma execução do release com 153 projetos, 33 operações e 460.812 itens do índice de artefatos, a reserva exclusiva para tests/performance.mjs retornou código 0. Houve aviso de Godot ou Blender externo. Cada rota usa uma consulta inicial de aquecimento e 30 amostras sequenciais, incluindo HTTP, leitura e JSON no cliente. P95 pelo posto superior, em ms.

| Rota | Mediana | P95 |
|---|---:|---:|
| live | 3,09 | 6,17 |
| projects | 7,20 | 8,75 |
| operations | 1,20 | 1,38 |
| settings | 1,05 | 1,22 |
| artifacts | 1,55 | 2,04 |
| mcp | 0,90 | 1,66 |

A leitura SQL de 100 projetos em conexão de teste node:sqlite teve P95 de 0,94 ms em 100 amostras. A CLI status em processo novo teve P95 de 13,92 ms em 20 amostras. Outra rodada sob carga variou até 40,26 ms no endpoint de projetos. Busca de texto rara em centenas de milhares de caminhos não integra a amostra.

## Consumo dos processos

scripts/measure.ps1 mede delta de tempo de CPU dividido pelo tempo real e processadores lógicos. Working set no fim da janela, incluindo páginas compartilhadas. Em um ensaio de 30 s com edições contínuas o observador chegou a 1,15% de CPU. Após espaçar releituras de árvores grandes e evitar regravar artefatos idênticos, outra janela de 45 s produziu os números abaixo. Houve atividade no computador e consultas durante a janela. Não se trata de comparação controlada.

| Processo | CPU total | Working set MiB |
|---|---:|---:|
| serve | 0,0433% | 10,88 |
| monitor | 0,0239% | 17,05 |
| watch | 0,2295% | 9,49 |
| Soma | 0,2967% | 37,42 |

O núcleo e as funções C compartilham executáveis. Não houve atribuição isolada de CPU por linguagem nem teste prolongado de vazamentos. A aba do navegador está fora da soma. O banco chegou a cerca de 299 MiB em disco, dominado por nomes de artefatos, com WAL adicional. O executável final mediu 623.104 bytes. A janela fica abaixo das metas iniciais de consumo, mas os resultados não demonstram comportamento em repouso prolongado.

## Reproduzir

Com o painel aberto, rode `.\scripts\measure.ps1 -Seconds 45` e `.\conductor.exe run --exclusive benchmark -- node.exe tests/performance.mjs`. O modo silencioso suspende novas coletas automáticas durante benchmark. Uma indexação ou uma chamada de sistema já iniciada pode continuar. A fila e as requisições locais continuam disponíveis.

## Proporção de Blood

`node scripts/count.mjs` usa git ls-files e mede bytes UTF-8 com LF e linhas não vazias. Conta o manifesto Blood, SQL embutido, comentários e testes internos na linguagem hospedeira. Exclui Markdown, fixtures de configuração, JSON de pacotes, dependências, bundle e binários. Com 62.152 bytes Blood e 11.510 de C e headers, Blood responde por 84,4% do backend. Somando os 64.714 bytes de interface, a parcela fica em 44,9%. Incluindo testes externos e scripts, 39,2% dos bytes próprios. Por linhas não vazias são respectivamente 80,1%, 28,9% e 26,3%. O JSX e o CSS são expandidos pelo Prettier e o Blood usa estilo mais compacto.
