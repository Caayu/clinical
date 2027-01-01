import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
const sources=execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0')
const groups={}, languages={}
for(const path of sources){
 const ext=path.split('.').pop()
 if(!['blood','h','c','tsx','ts','css','html','ps1','bat','mjs'].includes(ext))continue
 const g=path.startsWith('tests/')||path==='ui/verify.mjs'?'tests':path.startsWith('scripts/')||ext==='bat'?'scripts':ext==='blood'?'blood':path.startsWith('native/')?'native':'ui'
 const data=readFileSync(path,'utf8').replaceAll('\r\n','\n')
 const lang=({h:'C',c:'C',tsx:'TypeScript',ts:'TypeScript',mjs:'JavaScript',ps1:'PowerShell',bat:'Batch',blood:'Blood',css:'CSS',html:'HTML'})[ext]
 languages[lang]??={bytes:0,lines:0}
 languages[lang].bytes+=Buffer.byteLength(data)
 languages[lang].lines+=data.split('\n').filter(s=>s.trim()).length
 groups[g]??={bytes:0,lines:0}
 groups[g].bytes+=Buffer.byteLength(data)
 groups[g].lines+=data.split('\n').filter(s=>s.trim()).length
}
for(const row of Object.values(languages))row.share=(100*row.bytes/Object.values(languages).reduce((n,l)=>n+l.bytes,0)).toFixed(2)+'%'
console.table(languages)
console.table(groups)
for(const group of [['blood','native'],['blood','native','ui'],Object.keys(groups)]){
 const percent=k=>(100*groups.blood[k]/group.reduce((acc,g)=>acc+groups[g][k],0)).toFixed(1)
 console.log(group.join(' + '),'Blood % bytes',percent('bytes'),'% nonblank',percent('lines'))
}
