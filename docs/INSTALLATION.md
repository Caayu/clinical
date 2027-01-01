# Instalação e manutenção

## Pacote portátil

Extraia Conductor-win-x64.zip numa pasta local. Mantenha conductor.exe, ui/dist e scripts/launch.ps1 juntos. Execute INICIAR-CONDUCTOR.bat. O PowerShell local precisa permitir o script. O inicializador abre o navegador padrão e reaproveita uma instância saudável. Para uso manual, execute `.\conductor.exe serve` e navegue para http://127.0.0.1:47631. Fechar a aba mantém o servidor. Use `.\conductor.exe stop` e aguarde os coletores terminarem.

Testado em Windows 11 x64. Requer winsqlite3.dll com JSON, suporte a unixepoch e operadores JSON, além de Git recente no PATH para detalhes Git. Não usa serviços de nuvem, elevação, Python ou Node em produção. Não registra serviço, tarefas de inicialização nem PATH global.

## Compilar a partir do Git

Use Blood 0.0.29 em %LOCALAPPDATA%\Programs\Blood\bin, Clang do Visual Studio com SDK Windows e Node 24 com npm. A primeira instalação de dependências da UI requer rede ou cache. Na raiz, com o servidor parado, execute `.\scripts\build.ps1` e depois `.\scripts\package.ps1`. O ZIP fica em build. O compilador usa seu cache normal. O empacotamento exclui o banco, configurações e módulos npm.

## Dados locais

O diretório padrão é %LOCALAPPDATA%\Conductor. CONDUCTOR_HOME seleciona outro diretório de dados e CONDUCTOR_ROOT define a raiz inicial de um banco novo. Todos os clientes cooperativos devem compartilhar CONDUCTOR_HOME. O índice persiste entre execuções. Refaça o scan para reconciliar edições ocorridas com o observador desligado.

Use `conductor backup` para criar uma cópia consistente com VACUUM INTO. Para recuperação integral, pare todos os clientes, guarde a pasta antiga e copie o backup como conductor.sqlite em uma pasta de dados vazia. Nunca misture WAL/SHM de outra base. Exportação parcial e retenção estão descritas na [CLI](CLI.md).
