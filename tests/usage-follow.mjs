// Synthetic default sources only. Never use the caller's home or running server.
import assert from 'node:assert/strict'
import {execFileSync, spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync,mkdirSync,writeFileSync,appendFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {DatabaseSync} from 'node:sqlite'
import {setTimeout as wait} from 'node:timers/promises'

const exe=resolve(process.argv[2]||'clinical.exe')
const dir=mkdtempSync(join(tmpdir(),'Clinical follow '))
const root=join(dir,'workspace'),sessions=join(dir,'sessions')
for(const p of [root,sessions])mkdirSync(p)
const env={...process.env,CLINICAL_HOME:dir,CLINICAL_ROOT:root,USERPROFILE:dir,
  LOCALAPPDATA:dir,CODEX_HOME:dir,CLAUDE_CONFIG_DIR:dir,CLINICAL_PORT:process.env.CLINICAL_TEST_PORT||'47660'}
const cli=(...args)=>execFileSync(exe,args,{env,encoding:'utf8',windowsHide:true}).trim()
const usage=(...args)=>JSON.parse(cli('usage',...args))
cli('config','usage','1')
const db=new DatabaseSync(join(dir,'clinical.sqlite'))
db.exec('DROP INDEX IF EXISTS u_peak')
cli('status')
assert(db.prepare("SELECT 1 FROM sqlite_master WHERE name='u_peak'").get())

const rollout=join(sessions,'rollout-order.jsonl')
const record=i=>JSON.stringify({type:'event_msg',timestamp:new Date(Date.UTC(2026,10,20,0,0,i)).toISOString(),
  payload:{type:'token_count',info:{total_token_usage:{input_tokens:i*9,output_tokens:i,
    cached_input_tokens:i*3,cache_write_input_tokens:i,reasoning_output_tokens:0,total_tokens:i*10}}}})+'\n'
const series=Array.from({length:260},(_,i)=>i+1)
writeFileSync(rollout,JSON.stringify({type:'session_meta',payload:{id:'session-first'}})+'\n'+series.filter(i=>i%2).map(record).join(''))
const load=()=>usage('import','--confirm','--adapter','codex')
load()
appendFileSync(rollout,series.filter(i=>!(i%2)).map(record).join(''))
load()
assert.equal(usage('all')[0].tokens,'2600')
assert.equal(usage('health')[0].records,260)
assert.equal(db.prepare("SELECT count(*) n FROM usage_facts WHERE total=10").get().n,260)
for(const [metric,factor] of Object.entries({input:9,uncached:5,output:1,read:3,write:1,reasoning:0,native:10,tokens:10})){
  const report=usage('all','--metric',metric)[0]
  assert.equal(report.metricTokens,String(260*factor),metric)
  assert.equal(report.tokens,'2600')
  assert.equal(usage('events','--metric',metric)[0].metricTokens,String(factor))
}
assert.equal(usage('all','--metric','tool')[0].metricTokens,null)
assert.deepEqual(usage('events','--metric','tool'),[])
assert(usage('all','--metric','not-a-counter').error)
assert.equal(cli('usage','follow','--confirm'),'codex')
const child=spawn(exe,['serve'],{env,windowsHide:true})
const closed=once(child,'exit')
try{
  const [ready]=await once(child.stdout,'data')
  assert(String(ready).includes(env.CLINICAL_PORT))
  appendFileSync(rollout,record(261))
  for(let i=0;i<45;i++){
    if(db.prepare("SELECT count(*) n FROM usage_raw").get().n===261)break
    await wait(300)
  }
  assert.equal(usage('all')[0].tokens,'2610')
  cli('config','usage','0')
  cli('config','usage','1')
  assert.equal(usage('config').following,'')
  appendFileSync(rollout,record(262))
  await wait(5600)
  assert.equal(usage('all')[0].tokens,'2610')
  assert.equal(db.prepare('PRAGMA quick_check').get().quick_check,'ok')
  console.log('Ordered batches, upgrade, token metrics and follow opt-in passed')
}finally{
  db.close()
  if(child.exitCode==null){cli('stop');await closed}
}
