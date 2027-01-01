import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,appendFileSync,readFileSync,renameSync,unlinkSync} from 'node:fs'
import {spawn,spawnSync,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'

const dir=mkdtempSync(join(tmpdir(),'Clinical Ω usage ')),exe=resolve(process.argv[2]||'clinical.exe')
const env={...process.env,CLINICAL_HOME:dir,CLINICAL_ROOT:dir,USERPROFILE:dir}
const raw=(...args)=>execFileSync(exe,args,{env,encoding:'utf8'}).trim()
const query=(...args)=>JSON.parse(raw('usage',...args))
const stamp='2027-01-02T01:59:59Z'
let n=0
const file=(value,ext='json')=>{
 const p=join(dir,'fixture '+(++n)+'.'+ext)
 writeFileSync(p,typeof value==='string'?value:JSON.stringify(value))
 return p
}
const record=(event,extra={})=>({timestamp:stamp,provider:'Example',source:'SDK',semantics:'total',total:1,event,...extra})
const send=value=>query('ingest',file(value))
const total=(...args)=>query('all',...args)[0].tokens
const dbPath=join(dir,'clinical.sqlite')
assert.equal(spawnSync(exe,['usage','ingest',file(record('denied'))],{env}).status,2)
raw('config','usage','1')
const a={provider:'Anthropic',source:'claude',model:'claude-sonnet-4-6',timestamp:stamp,request:'r1',semantics:'exclusive',input:1000,read:3000,write:500,shortWrite:500,output:700,project:'=Formula',operation:'Build'}
const b={...a,provider:'OpenAI',request:'r2',model:'gpt-5.4',semantics:'inclusive',input:4500,reasoning:200,write:null,shortWrite:null}
for(const item of [a,b]){
 assert.equal(send(item).status,'accepted')
 assert.equal(send({...item,source:'otel'}).status,'duplicate')
 assert.equal(total('--provider',item.provider),'5200')
}
assert.equal(total(),'10400')
assert.equal(query('all')[0].estimate.toFixed(6),'0.031275')
assert.equal(send({...a,input:2}).status,'conflict')
const cumulative=(sequence,total,extra={})=>record('step-'+sequence,{kind:'cumulative',baseline:'zero',session:'test',sequence,total,...extra})
for(const i of [1,4,3,2,2,1,4,3])send(cumulative(i,[0,1000,1500,2400,2400][i]))
assert.equal(total('--session','test'),'2400')
send(cumulative(5,80))
assert.equal(total('--session','test'),'2400')
send(cumulative(6,30,{epoch:'restart'}))
assert.equal(total('--session','test'),'2430')
send(cumulative(7,10,{session:'missing',baseline:'unknown'}))
send(cumulative(8,30,{session:'missing',baseline:'unknown'}))
assert.equal(total('--session','missing'),'20')
// A delayed high and a temporary regression must never create another lifetime.
for(const i of [11,13,14,15,12]){
 const x=cumulative(i,[100,300,120,140,320][i-11],{session:'regression'})
 send(x)
}
assert.equal(total('--session','regression'),'320')
send(record('stream',{request:'Q',phase:'partial'}))
assert.equal(send(record('end',{request:'Q'})).status,'accepted')
send(record('retry',{request:'Q2',retry:'1'}))
send(record('child',{agent:'child',parentAgent:'parent'}))
send(record('big',{total:'999999999999999',model:'Unknown'}))
assert.equal(total('--model','Unknown'),'999999999999999')
assert.equal(send(record('undated',{timestamp:null})).status,'undated')
assert.equal(send(record('incomplete',{semantics:'exclusive',input:90})).status,'accepted')
assert.equal(send(record('profile',{profile:'second',request:'Q'})).status,'accepted')
assert.equal(spawnSync(exe,['usage','ingest',file(record('leak',{prompt:'EXCLUDED'}))],{env}).status,2)
assert.match(raw('usage','export','--format','csv','--limit','80'),/'=Formula/)
const ingestion=(adapter,path,flag='--confirm',...filters)=>query('import','--adapter',adapter,'--path',path,flag,...filters)[0]
const claude=file(JSON.stringify({type:'assistant',timestamp:stamp,sessionId:'C1',requestId:'X',cwd:'D:\\Design Ω',message:{model:'c',id:'x',content:'SECRET-FIXTURE',usage:{input_tokens:10,cache_read_input_tokens:50,cache_creation_input_tokens:30,output_tokens:10}}})+'\n','jsonl')
const prior=total()
assert.equal(ingestion('claude',claude,'--preview').preview.candidateTokens,'100')
assert.equal(total(),prior)
assert.equal(ingestion('claude',claude).records,1)
assert.equal(ingestion('claude',claude).records,0)
const lines=objects=>objects.map(v=>JSON.stringify(v)+'\n').join('')
const records=[{type:'session_meta',payload:{id:'TC',cwd:'D:\\Editor'}},{type:'turn_context',payload:{model:'test-model',effort:'high'}}]
for(const [i,value] of [100,150,240,240].entries())records.push({timestamp:'2027-01-02T03:00:0'+i+'Z',type:'event_msg',payload:{type:'token_count',info:{total_token_usage:{input_tokens:value-20,cached_input_tokens:10,output_tokens:20,total_tokens:value}}}})
const codex=file(lines(records),'jsonl')
assert.equal(ingestion('codex',codex,'--preview').preview.candidateTokens,'240')
const backstep=file(lines(records.concat([1,240,250].map((n,i)=>({timestamp:'2027-01-02T03:00:0'+(4+i)+'Z',type:'event_msg',payload:{type:'token_count',info:{total_token_usage:{input_tokens:n,output_tokens:0,total_tokens:n}}}})))),'jsonl')
assert.equal(ingestion('codex',backstep,'--preview').preview.candidateTokens,'250')
assert.equal(ingestion('codex',codex).records,4)
assert.equal(total('--session','TC'),'240')
const subset=file(lines(records).replace('"TC"','"filtered"'),'jsonl')
const after=String(Date.parse('2027-01-02T03:00:01Z')/1000)
assert.equal(ingestion('codex',subset,'--confirm','--from',after).records,3)
assert.equal(total('--session','filtered'),'90')
assert.equal(ingestion('codex',subset).records,1)
assert.equal(total('--session','filtered'),'240')
assert.equal(ingestion('generic',file(lines([{header:'1',prompt:'EXCLUDED'}]),'jsonl')).invalid,1)
const gemini=file({sessionId:'G1',messages:[{type:'user',content:'SECRET-FIXTURE'},{type:'gemini',id:'ge1',timestamp:stamp,tokens:{input:500,output:50,thoughts:90,cached:200,total:640}}]})
assert.equal(ingestion('gemini',gemini).records,1)
assert.equal(total('--session','G1'),'640')
const partial=file(lines([record('late1')])+'not-json\n'+JSON.stringify(record('late2')).slice(0,9),'jsonl')
assert.equal(ingestion('generic',partial).partial,1)
appendFileSync(partial,JSON.stringify(record('late2')).slice(9)+'\n')
assert.equal(ingestion('generic',partial).records,1)
renameSync(partial,partial+'.old')
writeFileSync(partial,lines([record('late3'),record('late1')]))
assert.equal(ingestion('generic',partial).duplicates,1)
writeFileSync(partial,lines([record('late4')]))
assert.equal(ingestion('generic',partial).records,1)
const end=total()
assert.equal(query('projects','--limit','100').reduce((v,x)=>v+BigInt(x.tokens||0),0n),BigInt(end))
raw('usage','rebuild')
assert.equal(total(),end)
const event=query('events','--session','TC')[0]
query('assign',file({id:String(event.id),project:'Moved',note:'Worktree retired'}))
assert.equal(query('edits')[0].assignment.project,'Moved')
assert.equal(total(),end)
assert(!readFileSync(dbPath).includes('SECRET-FIXTURE'))
assert(!readFileSync(dbPath).includes('EXCLUDED'))
if(Intl.DateTimeFormat().resolvedOptions().timeZone==='America/Sao_Paulo'){
 const days=query('history').map(row=>row.name)
 assert(days.includes('2027-01-01')&&days.includes('2027-01-02'))
}
const same=file(record('parallel',{project:'parallel',total:8000}))
await Promise.all(Array.from({length:6},async()=>{
 const child=spawn(exe,['usage','ingest',same],{env})
 assert.equal((await once(child,'exit'))[0],0)
}))
assert.equal(total('--project','parallel'),'8000')
const db=new DatabaseSync(dbPath)
assert.equal(db.prepare('pragma quick_check').get().quick_check,'ok')
db.close()
console.log('Usage ledger, cumulative order, profiles, pricing, recovery, imports, attribution and privacy OK')
