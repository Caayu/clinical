import {DatabaseSync} from 'node:sqlite'
import {spawn,execFileSync} from 'node:child_process'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {performance} from 'node:perf_hooks'
const root=mkdtempSync(join(tmpdir(),'Clinical-escala-'))
const env={...process.env,CLINICAL_HOME:root,CLINICAL_ROOT:root,CLINICAL_PORT:process.env.CLINICAL_PORT||'47637',USERPROFILE:root}
const exe=resolve('clinical.exe')
execFileSync(exe,['status'],{env})
const db=new DatabaseSync(join(root,'clinical.sqlite'))
db.exec(`BEGIN;
 WITH RECURSIVE n(i) AS (VALUES(1) UNION ALL SELECT i+1 FROM n WHERE i<460000)
 INSERT INTO artifacts SELECT 'X:\\scene\\render-'||i||'.png', 'studio-'||(i%153), CASE WHEN i%4 THEN 'Image' ELSE 'Report' END, 1700000000+(i/4) FROM n;
 INSERT INTO file_sizes SELECT path, 4000+rowid, changed FROM artifacts;
 COMMIT;`)
db.close()
console.log('Prepared search',execFileSync(exe,['index-search'],{env,encoding:'utf8'}).trim())
const server=spawn(exe,['serve','--companion'],{env,windowsHide:true,stdio:'pipe'})
const base='http://127.0.0.1:'+env.CLINICAL_PORT
try{
 assert.ok(String((await once(server.stdout,'data'))[0]).includes(base))
 for(const [options,n] of [[{},40],[{order:'size'},21],[{order:'kind'},21],[{project:'studio-1',kind:'Image'},21],[{term:'render-1.png'},2],[{offset:'459950'},2]]){
  const times=[]
  for(let i=0;i<n;i++){
   const t=performance.now()
   const r=await fetch(base+'/api/catalog',{method:'POST',headers:{Origin:base,'X-Clinical':'1'},body:JSON.stringify({...options,limit:'50000'})})
   const rows=await r.json()
   times.push(performance.now()-t)
   assert.equal(rows.length,options.term?1:options.offset?50:96)
   if(options.order==='size')assert.equal(rows[0].bytes,464000)
   if(options.kind)assert.ok(rows.every(x=>x.kind===options.kind&&x.project===options.project))
  }
  const cold=times.shift();times.sort((a,b)=>a-b)
  console.log(options,'first',cold.toFixed(2),'warm p95',times[Math.ceil(times.length*.95)-1].toFixed(2),'ms')
 }
}finally{
 if(server.exitCode===null){server.kill();await once(server,'exit')}
 rmSync(root,{recursive:true,force:true,maxRetries:3})
}
