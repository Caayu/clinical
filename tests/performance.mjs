import {performance} from 'node:perf_hooks'
import {execFileSync} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {join} from 'node:path'
const base=`http://127.0.0.1:${process.env.CLINICAL_PORT||47631}`
const stats=(times)=>{times.sort((a,b)=>a-b);return {median:times[Math.floor(times.length/2)].toFixed(2),p95:times[Math.ceil(times.length*.95)-1].toFixed(2)}}
const db=new DatabaseSync(join(process.env.CLINICAL_HOME||join(process.env.LOCALAPPDATA,'Clinical'),'clinical.sqlite'),{readOnly:true})
console.log(db.prepare("select (select count(*) from projects) projects,(select count(*) from artifacts) artifacts,(select count(*) from operations) operations,(select count(*) from samples) samples").get())
for(const route of ['live','activity','projects','operations','settings','artifacts','catalog','mcp']){
 const times=[]
 let size=0
 for(let i=0;i<31;i++){
   const start=performance.now()
   const r=await fetch(base+'/api/'+route,{method:'POST',headers:{Origin:base,'X-Clinical':'1'},body:'{}'})
   if(!r.ok)throw Error(String(r.status))
   const text=await r.text()
   size=Buffer.byteLength(text)
   JSON.parse(text)
   if(i)times.push(performance.now()-start)
 }
 console.log(route,stats(times),size)
}
const stmt=db.prepare('select info from projects order by changed desc limit 100')
const times=[]
for(let i=0;i<100;i++){const start=performance.now();stmt.all();times.push(performance.now()-start)}
console.log('SQLite 100 projects',stats(times))
const cli=[]
for(let i=0;i<20;i++){const start=performance.now();execFileSync('./clinical.exe',['status']);cli.push(performance.now()-start)}
console.log('CLI status',stats(cli))
