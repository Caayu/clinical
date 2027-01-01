# Como contribuir com o Conductor

Para reproduzir um problema, prefira um projeto temporário pequeno. Descreva a versão do Windows, o comando ou a tela, o resultado observado e o esperado. Remova caminhos pessoais, credenciais, identificadores de conta e conteúdo de sessões antes de enviar evidências.

## Preparar uma mudança

Confira as [issues abertas](https://github.com/Caayu/conductor/issues) e os [pull requests](https://github.com/Caayu/conductor/pulls) para evitar trabalho duplicado. Mantenha cada PR focado em um objetivo.

Em um clone do repositório, com a árvore de trabalho limpa, crie uma branch a partir da versão atual de `main`.

```powershell
git fetch origin
git switch --no-track -c fix/nome-curto origin/main
```

Se trabalhar em um fork, use o remoto do projeto original como base e envie a branch para o seu fork. Escolha um prefixo como `fix/`, `feat/`, `docs/` ou `chore/` conforme a mudança.

## Verificar no Windows

Siga a [instalação](docs/INSTALLATION.md) para configurar Blood 0.0.29, Clang, o SDK do Windows e Node 24. A integração HTTP usa Chrome e a porta 47631 livre. Encerre sua instância de desenvolvimento antes de recompilar.

```powershell
.\scripts\build.ps1
.\scripts\test.ps1 -Http
```

O GitHub Actions executa esses dois scripts em Windows x64 nos PRs para `main` e em atualizações de `main`. A suíte usa fixtures locais. Os testes de inicialização e desempenho que dependem do índice pessoal ficam fora da CI.

- Para corrigir um erro, inclua um teste que o reproduza quando possível.
- Se mudar o painel, confira as três resoluções descritas em [Testes](docs/TESTING.md). Anexe apenas capturas com dados que possam ser compartilhados.
- Preserve o Git em leitura nos projetos monitorados e os limites de escrita do MCP. Consulte [Segurança](docs/SECURITY.md) e [Arquitetura](docs/ARCHITECTURE.md).

## Enviar para revisão

Faça commits pequenos com um assunto descritivo e revise o que será publicado.

```powershell
git diff --check origin/main...HEAD
git diff --stat origin/main...HEAD
git status --short --branch
git push -u origin HEAD
```

Abra o PR para `main`. Explique o problema, o efeito da mudança e como verificá-la. Vincule a issue se houver. Informe os testes que ficaram pendentes e acompanhe as verificações na aba **Checks**. Envie ajustes à mesma branch durante a revisão.
