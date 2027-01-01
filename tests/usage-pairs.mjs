// Alternate two isolated companion builds over one synthetic scale database.
import {resolve,join} from 'node:path'
import {spawn,execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {DatabaseSync} from 'node:sqlite'
import {setTimeout as wait} from 'node:timers/promises'
const [volume,old,next]=process.argv.slice(2)
const root=resolve(volume)
assert(root.startsWith(resolve('.local')+'\\volume-'))
const port=process.env.CLINICAL_TEST_PORT||'47653'
const env={...process.env,CLINICAL_PORT:port,CLINICAL_HOME:root,CLINICAL_ROOT:root}
const db=new DatabaseSync(join(root,'clinical.sqlite'),{readOnly:true})
assert.equal(db.prepare('select count(*) c from usage_raw').get().c,10000000)
db.close()
async function post(port,view){
 const origin='http://127.0.0.1:'+port
 const res=await fetch(origin+'/api/'+(view?'usage':'live'),{method:'POST',headers:{origin,'X-Clinical':'1'},body:JSON.stringify({view})})
 assert(res.ok)
 return res.json()
}
const busy=async()=>process.env.CLINICAL_AUTHORITY&&(await post(process.env.CLINICAL_AUTHORITY)).queue.some(x=>['active','queued'].includes(x.state)&&['benchmark','cpu','gpu'].includes(x.resource))
for(let i=0;i<5;){
 while(await busy())await wait(10000)
 const pair={}
 for(const [k,file] of (i%2?[['a',old],['b',next]]:[['b',next],['a',old]])){
  const exe=resolve(file),server=spawn(exe,['serve','--companion'],{env,windowsHide:true})
  const end=once(server,'exit')
  try{
   const [ready]=await once(server.stdout,'data')
   assert(String(ready).includes(port))
   const q=async()=>assert.equal((await post(port,'projects')).reduce((s,row)=>s+Number(row.tokens),0),10000000000)
   await q()
   const result=[]
   for(let j=0;j<5;j++){const t=performance.now();await q();result.push(+(performance.now()-t).toFixed(2))}
   pair[k]=result.sort((a,b)=>a-b)
  }finally{
   execFileSync(exe,['stop'],{env})
   await end
  }
 }
 if(!await busy()){console.log(JSON.stringify(pair));i++}
}