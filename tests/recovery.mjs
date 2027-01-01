import { DatabaseSync } from 'node:sqlite'
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { setTimeout as sleep } from 'node:timers/promises'
import assert from 'node:assert/strict'

const exe=resolve(process.argv[2]||'clinical.exe')
const home=mkdtempSync(join(tmpdir(),'Clinical recovery Ω '))
const root=join(home,'fixture')
mkdirSync(root)
const port=process.env.CLINICAL_PORT||'47648'
const env={...process.env,CLINICAL_HOME:home,CLINICAL_ROOT:root,USERPROFILE:home,CLINICAL_PORT:port,LOCALAPPDATA:home,CODEX_HOME:home,CLAUDE_CONFIG_DIR:home}
const run=(...args)=>JSON.parse(execFileSync(exe,args,{env,windowsHide:true,encoding:'utf8'}))
const waitFor=async check=>{
 for(let i=0;i<100;i++){
  if(check())return
  await sleep(200)
 }
 throw Error('Timed out waiting for collector')
}
let server,db
const value=query=>Object.values(db.prepare(query).get())[0]
const data=join(home,'entry.json')
const update=(action,payload)=>{
 writeFileSync(data,JSON.stringify({session:'restore',...payload}))
 return run('session',action,data)
}
async function start(){
 server=spawn(exe,['serve'],{env,windowsHide:true,stdio:'pipe'})
 const ready=await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Collector failed')})])
 assert.ok(String(ready[0]).includes('127.0.0.1:'+port))
}
async function crash(){
 if(server?.exitCode===null && server.signalCode===null) {
  const done=once(server,'exit')
  server.kill()
  await done
  await sleep(5600)
 }
}
try{
 run('status')
 db=new DatabaseSync(join(home,'clinical.sqlite'),{timeout:5000})
 // Model a v3 database from before the additive registry migration.
 db.exec("DROP VIEW registry_v1; DROP TABLE providers; DROP TABLE signals; DROP TABLE sessions; DROP TABLE process_samples; INSERT INTO artifacts VALUES('Ω.txt','project','Report',11)")
 assert.equal(value('pragma user_version'),3)
 assert.equal(run('sessions').length,0)
 assert.equal(value("SELECT count(*) FROM artifacts WHERE path='Ω.txt'"),1)
 run('config','interval','2')
 run('config','samples','30')
 run('config','timeout','5')
 update('start_session',{provider:'Test',pid:String(process.pid)})
 const {stamp}=run('sessions','restore')[0]
 assert.ok(stamp && stamp!=='0')
 db.exec("WITH RECURSIVE n(i) AS (VALUES(1) UNION ALL SELECT i+1 FROM n WHERE i<400) INSERT INTO signals(session,at,event,action,state) SELECT 'restore',unixepoch(),'event-'||i,'update_activity','waiting' FROM n")
 db.exec("WITH RECURSIVE n(i) AS (VALUES(1) UNION ALL SELECT i+1 FROM n WHERE i<70) INSERT INTO samples SELECT i,'{}' FROM n; INSERT INTO process_samples VALUES('stale',1,1,'{}')")
 await start()
 await waitFor(()=>value('SELECT count(*) FROM signals')===250 && value('SELECT count(*) FROM samples')===30)
 assert.equal(value('SELECT count(*) FROM process_samples WHERE at=1'),0)
 assert.equal(value("SELECT count(*) FROM signals WHERE event='event-400'"),1)
 assert.equal(value("SELECT count(*) FROM signals WHERE event='event-1'"),0)
 const current=run('sessions','restore')[0]
 assert.equal(current.events.length,32)
 const event={event:'retry',milestone:'Durable',state:'running'}
 assert.equal(update('update_activity',event).state,'running')
 await crash()
 assert.equal(run('sessions','restore')[0].milestone,'Durable')
 // Avoid a clock-boundary race at the timeout threshold.
 await waitFor(()=>value("select effective from registry_v1 where session='restore'")==='disconnected')
 await start()
 assert.equal(run('sessions','restore')[0].source,'inferred')
 assert.ok(update('update_activity',event).duplicate)
 assert.equal(update('heartbeat',{}).state,'running')
 assert.equal(value("SELECT count(*) FROM signals WHERE event='retry'"),1)
 assert.equal(run('sessions','restore')[0].stamp,stamp)
 assert.equal(value('pragma quick_check'),'ok')
 console.log('v3 additive migration, retention, forced exit, reconnect and event replay passed')
}finally{
 await crash()
 db?.close()
 rmSync(home,{recursive:true,force:true,maxRetries:5})
}
