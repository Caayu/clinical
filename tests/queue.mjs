import {spawn,execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {setTimeout as wait} from 'node:timers/promises'
const exe=resolve(process.argv[2]||'conductor.exe')
const dir=mkdtempSync(join(tmpdir(),'Fila ação '))
const env={...process.env,CONDUCTOR_HOME:dir}
const cli=(...args)=>JSON.parse(execFileSync(exe,args,{env,encoding:'utf8'}))
const trace=join(dir,'trace.jsonl')
function start(i,ms){
  const source='const log=()=>require("fs").appendFileSync('+JSON.stringify(trace)+',JSON.stringify(['+i+',Date.now()])+"\\n");log();setTimeout(log,'+ms+')'
  return spawn(exe,['run','--exclusive','benchmark','--',process.execPath,'-e',source],{env,stdio:'inherit',windowsHide:true})
}
assert.deepEqual(cli('queue'),[])
const jobs=[1,2,3].map(i=>start(i,450))
const codes=await Promise.all(jobs.map(p=>once(p,'exit')))
assert.ok(codes.every(c=>c[0]===0))
const log=readFileSync(trace,'utf8').trim().split('\n').map(JSON.parse)
assert.equal(log.length,6)
for(let i=0;i<6;i+=2){assert.equal(log[i][0],log[i+1][0]);assert.ok(log[i+1][1]-log[i][1]>=400)}
console.log('3 exclusivos',JSON.stringify(log))
const crashed=start(4,1800)
const done=once(crashed,'exit')
await wait(300)
assert.equal(cli('queue')[0].state,'active')
crashed.kill()
await done
const after=cli('queue')[0]
assert.ok(after.state==='abandoned'||after.reason==='Filho ainda em execução')
await wait(1900)
assert.equal(cli('queue')[0].state,'abandoned')
const [a]=cli('reserve','gpu','2','3','shared')
assert.equal(cli('reserve','gpu','2','3','shared')[0].state,'active')
assert.equal(cli('reserve','gpu','10','3')[0].state,'queued')
assert.equal(cli('heartbeat',String(a.id))[0].state,'active')
await wait(2200)
assert.equal(cli('queue')[0].state,'active')
assert.equal(cli('queue').filter(x=>x.state==='expired').length,2)
const id=cli('queue')[0].id
assert.equal(cli('release',String(id))[0].state,'released')
console.log('crash, TTL, heartbeat, shared, release OK')
