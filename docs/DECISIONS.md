# Decisões de engenharia

1. **Blood 0.0.29 fixado por ambiente.** O executável usado no jogo local funciona com o Clang existente. Não houve troca da instalação. Novas versões exigem repetir as provas de ABI, concorrência e caminhos Windows.
2. **WinSQLite via C.** O agendador precisa arbitrar processos independentes. WAL com leitores concorrentes atende essa necessidade. A ponte vincula texto com sqlite3_bind_text e devolve uma coluna, frequentemente JSON gerado na consulta Blood. O compilador liga os fontes C ao EXE.
3. **Processos separados.** O servidor não precisa aguardar indexação ou PDH. A separação mantém a conexão e o buffer nativo restritos a um fluxo. Os três processos usam o mesmo código e banco.
4. **HTTP simples.** Winsock fornece bind e transporte. Blood valida a requisição e executa rotas. Bundle estático local e polling limitado evitam dependência de TLS e canais persistentes. SSE e WebSocket continuam opções se o tráfego medido justificar.
5. **Observação conservadora.** Um executável indica processo. O estado da tarefa é informado pelo agente ou fica desconhecido. Títulos, nomes de pasta e sufixos de operação são sugestões. Uma divergência Git sozinha não constitui conflito.
6. **Permissões MCP selecionadas ao iniciar.** A lista de ferramentas é menor em leitura. Escrita depende de identidade configurada fora da mensagem. Não há ferramenta que execute comandos.
