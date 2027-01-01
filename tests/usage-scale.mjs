// Storage and HTTP query benchmark. Direct synthetic loads exclude adapter throughput.
import { DatabaseSync } from 'node:sqlite'
import { spawn, execFileSync } from 'node:child_process'
import { join, resolve } from 'node:path'
import { mkdtempSync, appendFileSync, statfsSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'
import assert from 'node:assert/strict'
const exe=resolve(process.argv[2]||'clinical.exe'), dir=mkdtempSync(resolve('.local/volume-'))
const port=process.env.CLINICAL_TEST_PORT||'47658'
const env={...process.env,CLINICAL_HOME:dir,CLINICAL_ROOT:dir,CLINICAL_PORT:port}
const run=(...args)=>execFileSync(exe,args,{env,encoding:'utf8'})
async function post(port,route,body={}){
 const origin='http://127.0.0.1:'+port
 const r=await fetch(origin+'/api/'+route,{method:'POST',headers:{origin,'X-Clinical':'1'},body:JSON.stringify(body)})
 assert(r.ok)
 const data=await r.json()
 assert(!data.error,data.error)
 return data
}
async function gate(){
 const authority=process.env.CLINICAL_AUTHORITY
 if(authority)while((await post(authority,'live')).queue.some(x=>['active','queued'].includes(x.state)&&['benchmark','cpu','gpu'].includes(x.resource)))await wait(10000)
}
const stats=items=>{
 const s=[...items].sort((a,b)=>a-b), p=x=>+s[Math.ceil(x*s.length)-1].toFixed(3)
 return {n:s.length,p50:p(.5),p95:p(.95),p99:p(.99),max:p(1)}
}
run('status')
const d=new DatabaseSync(join(dir,'clinical.sqlite'))
d.exec('pragma journal_mode=wal;pragma synchronous=normal;pragma busy_timeout=10000')
for(let i=0;i<32;i++)d.prepare('insert into usage_dims(info) values(?)').run(JSON.stringify({project:'Atlas-'+i%8,provider:'Example',model:'A',agent:'agent-'+i%4,operation:'OP-'+i%16,session:'session-'+i,kind:'request'}))
const start=Math.floor(Date.now()/3600000)*3600-3600*24*27
let prior=0
console.log(dir)
for(const n of [100000,1000000,5000000,10000000]){
 const disk=statfsSync(dir)
 assert(disk.bavail*disk.bsize>10*1024**3)
 let elapsed=0
 for(let m=prior;m<n;m+=50000){
  await gate()
  const t=performance.now()
  d.exec(`BEGIN;
   WITH RECURSIVE b(i) AS (SELECT ${m+1} UNION ALL SELECT i+1 FROM b WHERE i<${m+50000})
   INSERT INTO usage_raw(id,uid,ts,seen,dim,meta,inp,outp,cr,total,native)
    SELECT i,'req-'||i,${start}+i%2332800,unixepoch(),i%32+1,
     json_object('event','req-'||i,'provider','Example','semantics','inclusive','input','900','output','100','read','400','native','1000','source','fixture'),900,100,400,1000,1000 FROM b;
   INSERT INTO usage_facts(id,ts,dim,inp,outp,cr,total,native)
    SELECT id,ts,dim,inp,outp,cr,total,native FROM usage_raw WHERE id>${m};
   COMMIT;`)
  elapsed+=performance.now()-t
 }
 await gate()
 const t=performance.now()
 d.exec(`BEGIN;DELETE FROM usage_hour;INSERT INTO usage_hour(ts,dim,n,known,minutes,inp,outp,cr,total,native,issues)
 SELECT ts/3600*3600,dim,count(*),count(total),count(distinct ts/60),sum(inp),sum(outp),sum(cr),sum(total),sum(native),0 FROM usage_facts GROUP BY 1,2;
 DELETE FROM usage_days; INSERT INTO usage_days SELECT unixepoch(h.ts,'unixepoch','localtime','start of day','utc'),h.dim,sum(h.n),sum(h.known),sum(h.minutes),sum(h.inp),sum(h.outp),sum(h.cr),sum(h.cw),sum(h.reasoning),sum(h.tool),sum(h.total),sum(h.native),sum(h.shortWrite),sum(h.longWrite),sum(h.usd),sum(h.brl),sum(h.estimate),sum(h.savings),sum(h.issues) FROM usage_hour h GROUP BY 1,2;
 DELETE FROM usage_dirty;COMMIT;pragma wal_checkpoint(truncate)`)
 const rollMs=performance.now()-t
 const size=d.prepare('select sum(pgsize) bytes,sum(case when name in(select name from sqlite_master where type=\'index\') then pgsize end) indexes from dbstat').get()
 const child=spawn(exe,['serve','--companion'],{env,windowsHide:true})
 try{
  await new Promise((ok,no)=>{child.stdout.once('data',ok);child.on('exit',()=>no(Error('server exited')))})
  let metrics={}
  for(let [key,query] of Object.entries({day:{view:'yesterday'},month:{view:'month'},projects:{view:'projects'},operations:{view:'operations'},filter:{view:'models',project:'Atlas-1',agent:'agent-1'},events:{view:'events',limit:'48'}})){
   await gate()
   const samples=[]
   for(let i=0;i<32;i++){
    const before=performance.now(),r=await post(port,'usage',query)
    samples.push(performance.now()-before)
    if(key==='projects')assert.equal(r.reduce((s,p)=>s+Number(p.tokens),0),n*1000)
    if(key==='events')assert.equal(r.length,48)
   }
   metrics[key]={first:+samples.shift().toFixed(2),...stats(samples)}
  }
  const raw=[],hour=[]
  for(let i=0;i<5;i++){
   await gate()
   for(let table of (i%2?['usage_facts','usage_hour']:['usage_hour','usage_facts'])){
    const before=performance.now()
    const value=d.prepare('select sum(total) n from '+table).get()
    ;(table==='usage_facts'?raw:hour).push(performance.now()-before)
    assert.equal(value.n,n*1000)
   }
  }
  let note={n,size,loadMs:Math.round(elapsed),rollMs:Math.round(rollMs),metrics,raw:stats(raw),hour:stats(hour)}
  appendFileSync(join(dir,'results.ndjson'),JSON.stringify(note)+'\n')
  console.log(n, size,metrics.projects)
 }finally{run('stop');await new Promise(ok=>{if(child.exitCode!=null)ok();else child.once('exit',ok)})}
 prior=n
}
d.close()
