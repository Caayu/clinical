import {DatabaseSync} from 'node:sqlite'
import {spawn,execFileSync,spawnSync} from 'node:child_process'
import {mkdtempSync,rmSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {setTimeout as sleep} from 'node:timers/promises'

// Exercise the slow exact fallback before the indexer has processed the tail.
const exe=resolve('clinical.exe')
const root=mkdtempSync(join(tmpdir(),'Clinical reads '))
const env={...process.env,CLINICAL_HOME:root,CLINICAL_ROOT:root,CLINICAL_PORT:process.env.CLINICAL_PORT||'47637',USERPROFILE:root}
const cli=(...args)=>execFileSync(exe,args,{env,windowsHide:true,encoding:'utf8'})
const base='http://127.0.0.1:'+env.CLINICAL_PORT
const api=async(name,body={},signal=AbortSignal.timeout(12000))=>{
 const r=await fetch(base+'/api/'+name,{method:'POST',headers:{Origin:base,'X-Clinical':'1'},body:JSON.stringify(body),signal})
 assert.ok(r.ok)
 return r.json()
}
const catalog=(term,signal)=>api('catalog',{term,limit:'12'},signal)
let server,db
try{
 cli('status')
 db=new DatabaseSync(join(root,'clinical.sqlite'),{timeout:3000})
 db.exec("BEGIN; WITH RECURSIVE n(i) AS (VALUES(1) UNION ALL SELECT i+1 FROM n WHERE i<1000000) INSERT INTO artifacts SELECT 'X:\\Production\\scene-'||i||'.png','Atlas','Image',1700000000+i FROM n; COMMIT")
 server=spawn(exe,['serve','--companion'],{env,windowsHide:true,stdio:'pipe'})
 assert.ok(String((await once(server.stdout,'data'))[0]).includes(base))
 const second=spawnSync(exe,['serve','--companion'],{env:{...env,CLINICAL_PORT:String(+env.CLINICAL_PORT+1)},timeout:3000,windowsHide:true})
 assert.equal(second.status,3)
 assert.ok((await api('conflicts')).some(c=>c.kind==='Collector rejected'))
 const start=performance.now()
 let finished=false
 const scans=Promise.all([catalog('~'),catalog('^')]).then(r=>{finished=true;return r})
 await sleep(23)
 assert.match((await catalog('!')).error,/busy/i)
 const durations={}
 for(let i=0;i<20;i++){
  for(const [route,body] of [['live',{}],['activity',{}],['operations',{}],['catalog',{}]]){
   const t=performance.now()
   const value=await api(route,body)
   assert.ok(!value.error)
   if(!finished)(durations[route]??=[]).push(performance.now()-t)
  }
  if(i===0){
   const t=performance.now()
   const lease=(await api('reserve',{resource:'benchmark',ttl:'60'}))[0]
   assert.equal(lease.state,'active')
   assert.equal((await api('cancel',{id:String(lease.id)}))[0].state,'released')
   assert.ok(!finished)
   console.log('reserve + release ms',+(performance.now()-t).toFixed(2))
  }
 }
 assert.deepEqual(await scans,[[],[]])
 console.log('workload ms',+(performance.now()-start).toFixed(2))
 for(const key of ['live','activity','operations','catalog']){
  const a=durations[key].sort((a,b)=>a-b)
  console.log(key,'overlapping',a.length,'p95',+a[Math.ceil(.95*a.length)-1].toFixed(2),'max',+a.at(-1).toFixed(2))
 }
 const ctrl=new AbortController()
 const work=catalog('~',ctrl.signal).catch(e=>e.name)
 await sleep(15)
 ctrl.abort()
 assert.equal(await work,'AbortError')
 await sleep(80)
 const slots=await Promise.all([catalog('.png'),catalog('scene-')])
 assert.ok(slots.every(r=>r.length===12))
 assert.equal(db.prepare('PRAGMA quick_check').get().quick_check,'ok')
 console.log('Backpressure, lease writes, live requests, cancellation, lock and recovery passed')
}finally{
 db?.close()
 if(server?.exitCode===null){server.kill();await once(server,'exit')}
 rmSync(root,{recursive:true,force:true,maxRetries:5})
}
