import {DatabaseSync} from 'node:sqlite'
import {spawn,execFileSync} from 'node:child_process'
import {mkdtempSync,rmSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {setTimeout as sleep} from 'node:timers/promises'

const exe=resolve('clinical.exe')
const stats=samples=>{
 samples.sort((a,b)=>a-b)
 return [50,95,99,100].map(p=>+samples[Math.ceil(samples.length*p/100)-1].toFixed(2))
}
const sizes=process.argv.slice(2).map(Number)
for(const count of sizes.length?sizes:[10000,100000,460000,1000000]){
 const root=mkdtempSync(join(tmpdir(),'Clinical search Ω '))
 const env={...process.env,CLINICAL_HOME:root,CLINICAL_ROOT:root,CLINICAL_PORT:process.env.CLINICAL_PORT||'47637',USERPROFILE:root}
 const cli=(...args)=>execFileSync(exe,args,{env,windowsHide:true,encoding:'utf8'})
 const url='http://127.0.0.1:'+env.CLINICAL_PORT
 const api=async(name,body={},signal)=>{
  const r=await fetch(url+'/api/'+name,{method:'POST',headers:{Origin:url,'X-Clinical':'1'},body:JSON.stringify(body),signal})
  assert.ok(r.ok)
  const rows=await r.json()
  if(rows.error)throw Error(rows.error)
  return rows
 }
 let server,db
 try{
  cli('status')
  const path=join(root,'clinical.sqlite')
  db=new DatabaseSync(path,{timeout:3000})
  const size=()=>+(db.prepare('pragma page_count').get().page_count*db.prepare('pragma page_size').get().page_size/1048576).toFixed(1)
  db.exec('BEGIN; WITH RECURSIVE n(i) AS (VALUES(1) UNION ALL SELECT i+1 FROM n WHERE i<'+count+") INSERT INTO artifacts SELECT 'X:\\scene\\render-'||i||'.png','studio-'||(i%153),CASE WHEN i%4 THEN 'Image' ELSE 'Report' END,1700000000+(i/4) FROM n; INSERT INTO file_sizes SELECT path,4000+rowid,changed FROM artifacts; COMMIT;")
  const long='X:\\'+'design\\'.repeat(60)+'Ωmega-測試-"Q".png'
  db.prepare('insert into artifacts values(?,?,?,?)').run(long,'studio-1','Image',1700000001)
  const before=size()
  const t=performance.now()
  const indexed=JSON.parse(cli('index-search'))
  assert.equal(indexed.through,count+1,JSON.stringify(indexed))
  const build=+(performance.now()-t).toFixed(1)
  const after=size()
  console.log({count,before,after,build})
  server=spawn(exe,['serve','--companion'],{env,windowsHide:true,stdio:'pipe'})
  assert.ok(String((await once(server.stdout,'data'))[0]).includes(url))
  const memory=()=>Number(execFileSync('powershell.exe',['-NoProfile','-Command','(Get-Process -Id '+server.pid+').WorkingSet64'],{windowsHide:true}))
  const initial=memory()
  const query=(body,signal)=>api('catalog',{limit:'96',...body},signal)
  for(const [term,n] of [['render-1.png',1],['.png',96],['NO-MATCH.xyz',0],['測試-"Q"',1],['9.',96],['render',96]]){
   const times=[]
   for(let j=0;j<32;j++){
    const start=performance.now()
    const hits=await query({term})
    times.push(performance.now()-start)
    assert.equal(hits.length,n,term)
    assert.ok(hits.every(x=>x.path.toLowerCase().includes(term.toLowerCase())))
   }
   console.log(count,term,'first',times.shift().toFixed(2),'p50/p95/p99/max',stats(times))
  }
  console.log('reader MiB before / after',initial/1048576,memory()/1048576)
  const page=await query({limit:'10'}),next=await query({cursor:page.at(-1).cursor,limit:'10'})
  assert.deepEqual([...page,...next],await query({limit:'20'}))
  assert.equal((await query({extension:'png',since:'1700000000',until:'1700000001',minBytes:'4002'})).length,6)
  const start=performance.now()
  db.exec("UPDATE artifacts SET path='X:\\scene\\moved.png' WHERE rowid=1; DELETE FROM artifacts WHERE rowid=2; INSERT INTO artifacts VALUES('X:\\scene\\fresh.png','studio-1','Image',1900000000)")
  const verify=async()=>{for(const [term,n] of [['render-1.png',0],['render-2.png',0],['fresh',1],['moved',1]])assert.equal((await query({term})).length,n)}
  const writeMs=performance.now()-start
  await verify()
  const change=performance.now()
  cli('index-search')
  console.log('incremental write(ms)',writeMs.toFixed(2),'index including CLI(ms)',(performance.now()-change).toFixed(2))
  await verify()
  const live=[],ops=[]
  const heavy=Promise.all([query({term:'~'}),query({term:'^'})])
  for(let i=0;i<30;i++){
   let t=performance.now()
   await api('live')
   live.push(performance.now()-t)
   t=performance.now()
   await api('operations')
   ops.push(performance.now()-t)
  }
  await heavy
  console.log('concurrent live',stats(live),'operations',stats(ops))
  if(count>=100000){
   const controller=new AbortController()
   const cancel=query({term:'~'},controller.signal).catch(e=>e.name)
   await sleep(5);controller.abort()
   assert.equal(await cancel,'AbortError')
   await sleep(40)
   await Promise.all([query({term:'Ωmega'}),query({term:'fresh'})])
  }
  assert.equal(db.prepare('pragma quick_check').get().quick_check,'ok')
 }finally{
  db?.close()
  if(server?.exitCode===null){server.kill();await once(server,'exit')}
  rmSync(root,{recursive:true,force:true,maxRetries:5})
 }
}
