# Segurança e privacidade

O modelo de confiança é um usuário local em máquina própria. A base, backups, argumentos digitados e área de transferência estão acessíveis de acordo com as permissões do Windows. Não copie segredos para relatos. O banco não tem criptografia própria.

## Superfície de acesso

- Servidor IPv4 em 127.0.0.1, porta fixa 47631, bind exclusivo. Só entrega o bundle conhecido e health por GET. Toda consulta de dados exige POST, Host e Origin exatos, X-Conductor e JSON limitado a 16 KiB. Sem autorização de [CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS) para outras origens. CSP restringe scripts, objetos, frames e imagens. Isso mitiga chamadas indevidas pelo navegador. Um programa local pode construir cabeçalhos iguais.
- A CLI local tem acesso de operador. Somente run executa o programa arbitrário solicitado explicitamente. MCP de leitura não expõe essa função, nem escrita ou abertura de arquivos. O painel registra relatos, ajusta parâmetros conhecidos e administra reservas próprias. Abertura de pasta exige clique explícito e caminho presente no índice.
- Diretórios fixos locais, verificações de atributos de cada componente e rejeição de reparse points reduzem escapes. A varredura descarta links, caches e nomes comuns de segredos. O leitor de documentos e configurações usa um limite de 512 KiB e evita links físicos múltiplos. Prévias são imagens raster locais limitadas a menos de 4 MiB. HTML e executáveis nunca são incorporados à página.
- O observador não captura argumentos de processos nem consulta conversas, cookies, tokens OAuth ou endpoints de conta. Não abre .claude.json. Os arquivos de configuração MCP permitidos são lidos localmente para seleção de campos. O diagnóstico não salva env, argumentos, URLs ou cabeçalhos de autorização.
- Git recebe [--no-optional-locks](https://git-scm.com/docs/git-status), --no-lazy-fetch, fsmonitor desligado e hooksPath desativado. Repositórios com filtro local detectado são ignorados para status. Nenhum comando de manutenção Git está exposto pelo Conductor.

## Limites de confiança

O mecanismo não é sandbox de repositórios hostis. Há intervalos entre validação e abertura de arquivos. Nomes enganosos, configurações Git inclusas ou globais e alterações simultâneas no sistema de arquivos merecem cautela. Inspecione raízes antes de autorizá-las. Não exponha o painel por proxy nem publique a base. Operações importadas e textos dos agentes são dados não confiáveis. Revise o contexto antes de enviá-lo a um modelo externo.
