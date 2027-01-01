import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
// Preserve only exact legacy wire identifiers and on-disk marker names.
const legacy=/\b(?:progresso\.md|pendencias\.md|resultados\.md|avaliar\.bat|jogar\.bat|Imagem|Relatório|Galeria|Executável|Vídeo|Documento)\b/gi
const terms=/[ãõçáéíóúâêôà]|\b(?:para|projeto[s]?|novo|nova|foto|falha|erro|dados|usuario|senha|servidor|indisponivel|arquivo[s]?|diretorio|concluido|instalacao|nenhum|aguardar|avisar|teste[s]?|configuracoes|fila|agente[s]?|historico|reserva[s]?|ajuda|iniciar|fechar|painel|executar|desenvolvimento|comando[s]?|agora|pasta[s]?|exemplo|caminho|ativa|expirada|limite|origem|modificado|leitura|ferramenta[s]?|ou|esta|este|como|uma|nao|criar|selecione|processo[s]?|disponivel|sucesso|validar|atualizar|verificar|diagnostico)\b/i
let failures=0
for(const file of execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(Boolean)){
 if(file==='scripts/english.mjs'||file.endsWith('OFL.txt')||file.endsWith('package-lock.json')||!/\.(md|tsx?|mjs|css|html|blood|bat|ps1|h|c|toml|json|ya?ml|svg)$/.test(file))continue
 const lines=[file,...readFileSync(file,'utf8').split(/\r?\n/)]
 for(const [i,line] of lines.entries()){
  const check=file.startsWith('src/')&&file.endsWith('.blood')?line.replace(legacy,''):line
  if(terms.test(check)){console.error(file+'('+i+'): check first-party language');failures++}
 }
}
if(failures)process.exitCode=1
else console.log('US English terminology guard passed')
