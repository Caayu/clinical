import { spawnSync, execFileSync, spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync, appendFileSync, readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { tmpdir } from 'node:os'
import { resolve, join } from 'node:path'
import { once } from 'node:events'
import { setTimeout as wait } from 'node:timers/promises'
import assert from 'node:assert/strict'
const dir=mkdtempSync(join(tmpdir(),'Clinical contracts ')),exe=resolve('clinical.exe')
const env={...process.env,CLINICAL_HOME:dir,CLINICAL_ROOT:dir,CLINICAL_PORT:process.env.CLINICAL_TEST_PORT||'47659'}
const cli=(...args)=>execFileSync(exe,args,{env,encoding:'utf8'}).trim()
const usage=(...args)=>JSON.parse(cli('usage',...args))
const timestamp='2027-01-01T12:00:00Z'
const item=(id,v=111)=>({event:'trace-'+id,timestamp,source:'SDK',project:'Example',provider:'Test',session:'trace',semantics:'total',total:v})
const file=(v,name='meta.json')=>{const p=join(dir,name);writeFileSync(p,JSON.stringify(v)+'\n');return p}
function call(name,args={},client){
 const input=JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'clinical_'+name,arguments:args}})+'\n'
 const r=spawnSync(exe,['mcp',...(client?['--agent',client]:[])],{input,env,encoding:'utf8'})
 assert.equal(r.status,0,r.stderr)
 return JSON.parse(JSON.parse(r.stdout).result.content[0].text)
}
cli('config','usage','1')
const adapterCases=[
 ['openai',{id:'a1',usage:{input_tokens:200,output_tokens:20,total_tokens:220,input_tokens_details:{cached_tokens:150}}}],
 ['anthropic',{id:'a2',usage:{input_tokens:20,output_tokens:20,cache_read_input_tokens:150,cache_creation_input_tokens:30}}],
 ['openrouter',{id:'a3',usage:{prompt_tokens:200,completion_tokens:20}}],
 ['lmstudio',{id:'a4',usage:{prompt_tokens:200,completion_tokens:20}}],
 ['gemini-api',{responseId:'g1',usageMetadata:{promptTokenCount:190,candidatesTokenCount:10,thoughtsTokenCount:20,totalTokenCount:220}}],
 ['ollama',{event:'o1',created_at:timestamp,eval_count:20,prompt_eval_count:200,done:true}],
 ['otel',{spanId:'s1',attributes:{'gen_ai.provider.name':'Sample','gen_ai.response.id':'req','gen_ai.usage.input_tokens':200,'gen_ai.usage.output_tokens':20}}]
]
for(const [adapter,source] of adapterCases){
 const path=file({...source,timestamp,content:'not-for-storage'},adapter+'.jsonl')
 assert.equal(usage('import','--adapter',adapter,'--path',path,'--confirm')[0].records,1,adapter)
 assert.equal(usage('all','--source',adapter)[0].tokens,'220')
}
assert.equal(call('usage_summary')[0].tokens,'1540')
const session='studio'
assert.equal(call('start_session',{session,provider:'Studio'},'agent').session,session)
const event={session,event:'p1',request:'n1',timestamp,semantics:'inclusive',input:'100',output:'70'}
assert(call('usage_ingest',event).error)
assert(call('usage_ingest',event,'wrong').error)
assert.equal(call('usage_ingest',event,'agent').status,'accepted')
assert.equal(call('usage_ingest',event,'agent').status,'duplicate')
assert.equal(call('usage_session',{session})[0].tokens,'170')
assert.equal(call('report_usage',{session,source:'SDK',input:'100'},'agent').session,session)
assert.equal(usage('snapshots').length,1)
assert.equal(call('usage_summary')[0].tokens,'1710')
for(const view of ['today','history','projects','operations','agents','models','breakdown','compare','sources','coverage','budget','reconcile','export']){
 assert(!call('usage_'+view,{limit:'2',budget:'32000'}).error,view)
}
usage('ingest',file(item(1)))
usage('group',file({project:'Example',family:'Research'}))
assert.equal(usage('all','--family','Research')[0].tokens,'111')
cli('usage','rebuild')
assert.equal(usage('all','--family','Research')[0].tokens,'111')
usage('policy',file({subscription:'Example',monthlyFee:50,currency:'BRL',daily:2000,fx:4.5,fxSource:'manual',fxDate:'2027-01-01'}))
assert.equal(usage('budget').currency,'BRL')
for(const [since,input] of [['2026-01-01',1],['2027-01-01',2]])usage('rate',file({provider:'Example',model:'X',currency:'USD',url:'https://example.org',verified:'2027-01-01',since,input,read:0,output:0}))
for(const [id,ts] of [['r1','2026-12-01'],['r2','2027-01-02']])usage('ingest',file({event:id,timestamp:ts,provider:'Example',source:'SDK',model:'X',input:1000000,output:50,read:0,semantics:'inclusive'}))
assert.equal(usage('all','--model','X')[0].estimate,3)
const records=Array.from({length:1800},(_,i)=>JSON.stringify(item(10000+i))).join('\n')+'\n'
const path=join(dir,'feed.usage.jsonl')
writeFileSync(path,records)
const cmd=['usage','import','--adapter','generic','--path',path,'--confirm']
const processA=spawn(exe,cmd,{env,windowsHide:true})
const end=once(processA,'exit')
await wait(180)
assert(processA.kill())
await end
cli(...cmd)
assert.equal(usage('all','--project','Example')[0].tokens,String(1801*111))
appendFileSync(path,JSON.stringify(item(99999))+'\n')
const t=performance.now()
cli(...cmd)
assert.equal(usage('all','--project','Example')[0].tokens,String(1802*111))
console.log('Incremental invocation plus summary (ms)', Math.round(performance.now()-t))
const db=new DatabaseSync(join(dir,'clinical.sqlite'))
assert.equal(db.prepare('PRAGMA quick_check').get().quick_check,'ok')
db.exec("CREATE TRIGGER disk_pressure BEFORE INSERT ON usage_raw BEGIN SELECT RAISE(ABORT,'simulated storage rejection'); END;")
const before=usage('all')[0].tokens
assert.notEqual(spawnSync(exe,['usage','ingest',file(item(1000000))],{env}).status,0)
assert.equal(usage('all')[0].tokens,before)
db.exec("DROP TRIGGER disk_pressure")
db.close()
assert(!readFileSync(join(dir,'clinical.sqlite')).includes('not-for-storage'))
assert.equal(usage('retain','10000','--confirm'),0)
assert.equal(usage('all')[0].tokens,before)
cli('usage','purge','--confirm')
assert.equal(usage('all')[0].tokens,null)
console.log('STDIO read and write scopes, export adapters, rates, restart, simulated storage rejection, grouping and deletion passed')
