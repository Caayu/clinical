import {DatabaseSync} from 'node:sqlite'
import {mkdirSync,existsSync,writeFileSync,readFileSync,renameSync,copyFileSync,cpSync,statSync,appendFileSync} from 'node:fs'
import {execFileSync,spawn} from 'node:child_process'
import {once} from 'node:events'
import {join,resolve} from 'node:path'
import {setTimeout as sleep} from 'node:timers/promises'
import {cpus} from 'node:os'
import assert from 'node:assert/strict'

const [action='status',id='hour',length='60',port='47645']=process.argv.slice(2)
assert.match(id,/^[a-z0-9-]{1,30}$/)
const home=resolve('.local','soak-'+id),status=join(home,'status.json'),stop=join(home,'stop')
// A power loss can truncate the last status file. Keep the append-only trace readable.
if(action==='status'||action==='summary'){
 const parse=text=>{try{return JSON.parse(text)}catch{return null}}
 const log=join(home,'trace.jsonl')
 const trace=existsSync(log)?readFileSync(log,'utf8').split('\n').map(parse).filter(Boolean):[]
 const saved=existsSync(status)?parse(readFileSync(status,'utf8')):null
 const state=saved??trace.at(-1)
 if(!state)throw Error('No valid status or trace for this run')
 if(!saved||state.phase==='running'&&Date.now()-Date.parse(state.updated)>180000)state.phase='stale'
 if(!saved)state.recoveredFromTrace=true
 if(action==='summary'){
  const stats=series=>{
   const a=series.filter(Number.isFinite).toSorted((x,y)=>x-y)
   if(!a.length)return null
   return {min:a[0],p50:a[Math.ceil(.50*a.length)-1],p95:a[Math.ceil(.95*a.length)-1],max:a.at(-1)}
  }
  state.trace={points:trace.length,elapsedMinutes:+((Date.parse(state.updated)||state.at)-Date.parse(state.start))/60000,
    dbFirst:trace[0]?.dbBytes,dbLast:trace.at(-1)?.dbBytes,
    ...Object.fromEntries(['liveMs','searchMs','cpuPct','ramMiB','handles','threads'].map(k=>[k,stats(trace.map(x=>x[k]??x.native?.[k]))]))}
 }
 console.log(JSON.stringify(state,null,2))
 process.exit()
}
if(action==='stop'){assert.ok(existsSync(status));writeFileSync(stop,'stop');process.exit()}
assert.equal(action,'run')
assert.ok(Number(length)>0 && Number(length)<=1440 && Number(port)>=1024 && Number(port)<65536)
mkdirSync(resolve('.local'),{recursive:true})
mkdirSync(home)
const root=join(home,'workspace'),project=join(root,'Quartz'),exe=join(home,'clinical.exe'),file=join(home,'clinical.sqlite')
mkdirSync(project,{recursive:true})
writeFileSync(join(project,'package.json'),'{}')
copyFileSync(resolve(process.argv[6]||'clinical.exe'),exe)
cpSync('ui/dist',join(home,'ui/dist'),{recursive:true})
const env={...process.env,CLINICAL_ROOT:root,CLINICAL_HOME:home,CLINICAL_PORT:port,USERPROFILE:home,LOCALAPPDATA:home,CLAUDE_CONFIG_DIR:home,CODEX_HOME:home,GEMINI_CLI_HOME:home}
const run=(args,input)=>execFileSync(exe,args,{env,windowsHide:true,encoding:'utf8',input,timeout:15000}).trim()
const state={id,version:JSON.parse(run(['status'])).version,start:new Date().toISOString(),minutes:+length,pid:process.pid,port:+port,phase:'running',cycles:0,errors:0,restarts:0,recoveryMs:[],expected:0,lost:0}
const db=new DatabaseSync(file,{readOnly:true,timeout:3000})
const base='http://127.0.0.1:'+port
const write=()=>{writeFileSync(status+'.new',JSON.stringify({...state,updated:new Date().toISOString()},null,2),{flush:true});renameSync(status+'.new',status)}
const api=async(route,args={})=>{
 const start=performance.now()
 const res=await fetch(base+'/api/'+route,{method:'POST',headers:{Origin:base,'X-Clinical':'1'},body:JSON.stringify(args),signal:AbortSignal.timeout(7000)})
 assert.ok(res.ok)
 const value=await res.json()
 assert.ok(!value.error)
 return Math.round(100*(performance.now()-start))/100
}
const stats=()=>JSON.parse(execFileSync('powershell.exe',['-NoProfile','-Command',
 'Get-Process -Name clinical -ErrorAction SilentlyContinue | Where-Object {$_.Path -eq $env:SOAK_EXE} | Select-Object Id,CPU,WorkingSet64,Handles,@{n="Threads";e={$_.Threads.Count}} | ConvertTo-Json -Compress -AsArray'.replace(' -AsArray','')
],{windowsHide:true,env:{...env,SOAK_EXE:exe},encoding:'utf8'}).trim()||'[]')
let server,prev=[],last=0
async function launch(){
 const begin=performance.now()
 server=spawn(exe,['serve'],{windowsHide:true,stdio:['ignore','pipe','pipe'],env})
 const line=await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Startup failed')})])
 assert.ok(String(line[0]).includes(base))
 await api('live')
 state.recoveryMs.push(Math.round(performance.now()-begin))
}
async function halt(crash){
 if(server?.exitCode===null&&server.signalCode===null){
  const done=once(server,'exit')
  if(crash)server.kill()
  else run(['stop'])
  await done
 }
 for(let i=0;i<12;i++){
  if(![].concat(stats()).length)return
  await sleep(1000)
 }
 throw Error('Collectors did not drain')
}
function batch(steps){
 const lines=steps.map(([name,args],i)=>JSON.stringify({jsonrpc:'2.0',id:i+1,method:'tools/call',params:{name:'clinical_'+name,arguments:args}}))
 const results=run(['mcp','--agent','soak'],lines.join('\n')+'\n').split('\n').map(JSON.parse)
 assert.equal(results.length,steps.length)
 for(const response of results)assert.equal(response.result.isError,false)
}
function snapshot(){
 const now=Date.now(),current=[].concat(stats())
 const sum=key=>current.reduce((s,p)=>s+p[key],0)
 const cpu=current.reduce((s,p)=>s+Math.max(0,p.CPU-(prev.find(q=>p.Id===q.Id)?.CPU??p.CPU)),0)
 state.native={processes:current.length,cpuPct:last?+(cpu*100000/(now-last)/cpus().length).toFixed(4):null,ramMiB:+(sum('WorkingSet64')/1048576).toFixed(2),handles:sum('Handles'),threads:sum('Threads')}
 state.dbBytes=['','-wal'].reduce((n,s)=>n+(existsSync(file+s)?statSync(file+s).size:0),0)
 state.samples=db.prepare('SELECT count(*) n FROM samples').get().n
 state.lost=Math.max(0,state.expected-db.prepare("SELECT count(*) n FROM signals WHERE event LIKE 'step-%'").get().n)
 appendFileSync(join(home,'trace.jsonl'),JSON.stringify({...state,at:now})+'\n',{flush:true})
 prev=current;last=now
}
write()
try{
 run(['config','interval','3'])
 run(['scan'])
 await launch()
 const end=Date.parse(state.start)+length*60000
 while(Date.now()<end&&!existsSync(stop)){
  const i=state.cycles,session='cycle-'+Math.floor(i/6)
  try{
   if(i>0&&i%30===0){await halt(i%60!==0);await launch();state.restarts++}
   writeFileSync(join(project,'report.md'),'Fixture '+i)
   const s={session}
   const steps=[['start_session',{session,provider:'Synthetic',project,pid:String(process.pid)}],['heartbeat',s],
    ['update_activity',{session,state:'running',milestone:'Sample '+i,event:'step-'+i}]]
   if(i%6===3)steps.push(['disconnect',s])
   if(i%6===5)steps.push([i%12===5?'complete_session':'report_failure',s])
   batch(steps)
   state.expected++
   if(i%3===0){
    const first=JSON.parse(run(['reserve','gpu','25']))[0],second=JSON.parse(run(['reserve','gpu','25']))[0]
    assert.equal(first.state,'active');assert.equal(second.state,'queued')
    run(['release',String(first.id)]);run(['release',String(second.id)])
    run(['reconcile'])
   }
   state.liveMs=await api('live')
   state.searchMs=await api('catalog',{term:'report'})
   if(i%3===0)snapshot()
  }catch(e){state.errors++;state.lastError=String(e.message).slice(0,240)}
  state.cycles++;write()
  for(let j=0;j<20&&Date.now()<end&&!existsSync(stop);j++)await sleep(1000)
 }
 snapshot()
 state.integrity=db.prepare('pragma quick_check').get().quick_check
 state.phase=existsSync(stop)?'stopped':'completed'
} catch(error){state.phase='failed';state.errors++;state.lastError=error.message;throw error}
finally{write();db.close();await halt(true)}
