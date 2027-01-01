import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {spawn,execFileSync} from 'node:child_process'
import {join,resolve} from 'node:path'
import {once} from 'node:events'
import {setTimeout as sleep} from 'node:timers/promises'
import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
const home=mkdtempSync(join(tmpdir(),'Clinical cost '))
const exe=resolve('clinical.exe')
const env={...process.env,CLINICAL_HOME:home,CLINICAL_ROOT:home,CLINICAL_PORT:process.env.CLINICAL_PORT||'47647',LOCALAPPDATA:home,USERPROFILE:home,CLAUDE_CONFIG_DIR:home,CODEX_HOME:home}
const base='http://127.0.0.1:'+env.CLINICAL_PORT
const run=(args,input)=>execFileSync(exe,args,{input,env,windowsHide:true,encoding:'utf8'}).trim()
const launch=(...args)=>spawn(exe,args,{env,windowsHide:true,stdio:'pipe'})
const stats=t=>[50,95,99].map(q=>+t.sort((a,b)=>a-b)[Math.ceil(t.length*q/100)-1].toFixed(3))
const api=async name=>{
 const t=performance.now()
 const r=await fetch(base+'/api/'+name,{method:'POST',headers:{'X-Clinical':'1',Origin:base},body:'{}'})
 assert.ok(r.ok)
 const data=await r.text()
 JSON.parse(data)
 return [performance.now()-t,Buffer.byteLength(data)]
}
const perf=async name=>{
 const times=[]
 let bytes=0
 for(let j=0;j<51;j++){
  const [t,b]=await api(name)
  if(j)times.push(t)
  bytes=b
 }
 console.log(name,stats(times),bytes)
}
run(['config','interval','2'])
run(['config','timeout','1800'])
const server=launch('serve')
const peers=[]
let db
const drain=async()=>{await Promise.all(peers.splice(0).map(async p=>{
 if(p.exitCode!==null)return
 const done=once(p,'close')
 p.stdin.end()
 await done
}))}
try{
 assert.ok(String((await once(server.stdout,'data'))[0]).includes(base))
 db=new DatabaseSync(join(home,'clinical.sqlite'),{timeout:5000})
 const message=(name,args,id)=>JSON.stringify({jsonrpc:'2.0',id,method:'tools/call',params:{name:'clinical_'+name,arguments:args}})
 const batch=(name,count,fields)=>{
  const input=Array.from({length:count},(_,i)=>message(name,fields(i),i+1)).join('\n')+'\n'
  const t=performance.now()
  const data=run(['mcp','--agent','profile'],input)
  const ms=performance.now()-t
  const requests=data.split('\n').map(JSON.parse)
  assert.equal(requests.length,count)
  assert.ok(requests.every(r=>!r.result.isError))
  return +(ms/count).toFixed(3)
 }
 let old=0
 for(const n of [0,10,50,200]){
  if(n){
   console.log('registration ms/record',batch('start_session',n-old,i=>({session:'task-'+(i+old),provider:'Test',model:'Atlas',milestone:'Fixture'})))
   console.log('heartbeat ms/record',batch('heartbeat',500,i=>({session:'task-'+(i%n)})))
  }
  old=n
  console.log('agents',n,'DB bytes',db.prepare('pragma page_count').get().page_count*4096)
  await perf('activity')
 }
 const reading=()=>JSON.parse(execFileSync('powershell.exe',['-NoProfile','-Command',
  '$p=Get-CimInstance Win32_Process -Filter "ParentProcessId='+server.pid+'"|Where-Object {$_.Name -eq "clinical.exe" -and $_.CommandLine -match "\\bmonitor\\b"};Get-Process -Id $p.ProcessId|Select-Object CPU,WorkingSet64|ConvertTo-Json -Compress'
 ],{encoding:'utf8',windowsHide:true}))
 for(const n of [0,24,0,24]){
  for(let i=0;i<n;i++)peers.push(launch('mcp'))
  await sleep(4100)
  const before=reading()
  const at=Date.now()
  const last=()=>db.prepare('select max(at) at from samples').get().at
  const from=last()
  await sleep(30500)
  const after=reading()
  const rows=db.prepare("select avg(metrics->>'count') processes,count(*) samples from samples where at>?").get(from)
  console.log('additional peers',n,'mean process count',Math.round(rows.processes),'samples',rows.samples,'elapsed',Date.now()-at,'monitor CPU ms',1000*(after.CPU-before.CPU),'MiB',+(after.WorkingSet64/1048576).toFixed(2))
  await perf('live')
  await drain()
 }
}finally{
 await drain()
 db?.close()
 if(server.exitCode===null){const done=once(server,'close');run(['stop']);await done}
 await sleep(6100)
 rmSync(home,{recursive:true,force:true,maxRetries:4})
}
