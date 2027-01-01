import {DatabaseSync} from 'node:sqlite'
import {execFileSync,spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import assert from 'node:assert/strict'
const root=mkdtempSync(join(tmpdir(),'Clinical Registry Ω '))
const project=join(root,'Quartz studio'),exe=resolve('clinical.exe')
const env={...process.env,USERPROFILE:root,CLINICAL_ROOT:root,CLINICAL_HOME:join(root,'data'),CLINICAL_PORT:process.env.CLINICAL_PORT||'47644'}
mkdirSync(project)
writeFileSync(join(project,'package.json'),'{}')
const cli=(...args)=>JSON.parse(execFileSync(exe,args,{env,encoding:'utf8'}))
const sid='work-1',s={session:sid}
const rpc=(name,args)=>JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'clinical_'+name,arguments:args}})+'\n'
async function batch(owner,requests){
 const child=spawn(exe,['mcp',...(owner?['--agent',owner]:[])],{env,windowsHide:true})
 let output=''
 child.stdout.on('data',v=>output+=v)
 child.stderr.on('data',v=>process.stderr.write(v))
 const end=once(child,'close')
 child.stdin.end(requests.map(([name,args])=>rpc(name,args)).join(''))
 assert.equal((await end)[0],0)
 const lines=output.trim().split('\n').map(x=>JSON.parse(JSON.parse(x).result.content[0].text))
 assert.equal(lines.length,requests.length)
 return lines
}
const call=async(name,args,owner='a')=>(await batch(owner,[[name,args]]))[0]
let db
try{
 cli('scan')
 db=new DatabaseSync(join(env.CLINICAL_HOME,'clinical.sqlite'),{timeout:5000})
 const start={...s,provider:'Example',client:'Editor',model:'Atlas',project,pid:String(process.pid),output:join(project,'shared.txt'),resource:'render'}
 assert.ok((await call('start_session',start,'')).error)
 assert.ok((await call('start_session',{...start,owner:'a'})).error)
 assert.ok((await call('start_session',{...start,pid:'99999999999'})).error)
 const reg=await call('register_agent',{provider:'Example',client:'Editor'})
 assert.equal(reg.agent,'mcp-a')
 assert.deepEqual(await call('register_agent',{provider:'Example'}),reg)
 assert.ok((await call('register_agent',{provider:'Another'})).error)
 const launched=await Promise.all(Array.from({length:6},()=>call('start_session',start)))
 assert.ok(launched.every(a=>a.state==='active'))
 assert.ok((await call('start_session',start,'b')).error)
 assert.ok((await call('heartbeat',s,'b')).error)
 assert.ok((await call('heartbeat',{...s,id:'4'})).error)
 const session=async()=>(await call('get_session',s))[0]
 assert.equal((await session()).events.length,1)
 const event={...s,event:'update-1',state:'waiting',milestone:'Ready'}
 assert.equal((await call('update_activity',event)).state,'waiting')
 assert.ok((await call('update_activity',event)).duplicate)
 assert.ok((await call('update_activity',{...s,state:'failed'})).error)
 assert.equal((await session()).events.length,2)
 assert.ok((await session()).declaredAt.model)
 assert.ok((await session()).declaredAt.milestone)
 assert.ok((await call('heartbeat',{...s,operation:'other'})).error)
 assert.ok((await call('update_activity',{...s,provider:'spoof'})).error)
 assert.ok((await call('register_agent',{})).error)
 assert.ok((await call('report_usage',{...s,source:'provider',input:'42'})).error)
 cli('config','usage','1')
 const usage={...s,source:'provider',input:'42',tokensOut:'13',cached:'12',cost:'0.01',currency:'USD'}
 for(const invalid of [{input:'-2'},{source:''},{cost:'NaN'},{currency:'us'}])assert.ok((await call('report_usage',{...usage,...invalid})).error)
 assert.ok((await call('report_usage',usage)).heartbeat)
 assert.equal((await session()).usage.input,'42')
 cli('config','timeout','5')
 db.exec("UPDATE sessions SET beat=unixepoch()-30")
 assert.equal((await session()).state,'disconnected')
 assert.equal((await session()).source,'inferred')
 assert.equal((await call('heartbeat',s)).state,'waiting')
 assert.ok((await session()).events.find(e=>e.action==='heartbeat_timeout'))
 await call('disconnect',s)
 assert.ok((await call('heartbeat',s)).error)
 assert.equal((await call('start_session',s)).state,'active')
 assert.equal((await call('get_agent',{agent:'mcp-a'})).sessions.length,1)
 const stamp=(await session()).stamp
 db.exec("UPDATE sessions SET stamp='1'")
 assert.ok((await call('start_session',start)).error)
 db.prepare('update sessions set stamp=?').run(stamp)
 cli('checkpoint','TEST-011',project,'running')
 cli('checkpoint','TEST-012',project,'running')
 assert.ok((await call('link_operation',{...s,operation:'BAD'})).error)
 assert.equal((await call('link_operation',{...s,operation:'TEST-011'})).state,'active')
 await call('start_session',{...start,session:'work-2',operation:'TEST-012'},'b')
 assert.equal((await call('list_agents',{limit:'1',offset:'1'})).length,1)
 assert.equal((await call('list_agents',{})).length,2)
 const first=cli('reserve','benchmark','120')[0],second=cli('reserve','benchmark','120')[0]
 assert.equal(second.state,'queued')
 db.exec("insert or replace into samples values(unixepoch(),json_object('gpu',77))")
 const flags=cli('conflicts')
 for(const name of ['Shared worktree','Output collision','Benchmark queue','Rendering declared','Benchmark pressure','Resource overlap'])
  assert.ok(flags.some(f=>f.kind===name&&f.certainty&&f.at&&f.action),name)
 cli('release',String(first.id));cli('release',String(second.id))
 assert.equal((await call('report_failure',{session:'work-2'},'b')).state,'failed')
 assert.equal((await call('complete_session',s)).state,'completed')
 assert.ok((await call('complete_session',s)).duplicate)
 assert.ok((await call('heartbeat',s)).error)
 assert.equal((await call('get_session',s))[0].operation,'TEST-011')
 assert.equal(cli('sessions').length,2)
 assert.ok(!cli('conflicts').some(f=>f.kind==='Shared worktree'))
 assert.ok((await call('get_session',{...s,budget:'40'})).error)
 const hook=(name,overrides={})=>execFileSync(exe,['hook','codex','studio'],{env,encoding:'utf8',stdio:'pipe',
  input:JSON.stringify({session_id:'studio-1',hook_event_name:name,model:'Atlas',cwd:project,transcript_path:'private-path',extra:'sensitive'.repeat(1300),...overrides})})
 assert.equal(hook('SessionStart'),'')
 assert.equal(cli('sessions','studio-1')[0].project,project)
 assert.ok(!JSON.stringify(cli('sessions')).match(/sensitive|private-path/))
 assert.throws(()=>hook('UserPromptSubmit'))
 assert.throws(()=>hook('SessionStart',{extra:'x'.repeat(17000)}))
 assert.equal(hook('SessionEnd'),'')
 assert.equal(cli('sessions','studio-1')[0].state,'disconnected')
 cli('config','usage','0')
 const file=join(root,'event.json')
 writeFileSync(file,JSON.stringify({id:'TEST-011',project,state:'running',usage:{input:42,extra:'private'}}))
 cli('report',file)
 assert.equal(db.prepare("select details->>'usage' u from events order by id desc limit 1").get().u,null)
 cli('config','processGpu','0')
 cli('sample')
 const data=JSON.parse(db.prepare("select value from cache where key='processes'").get().value)
 assert.ok(data.every(p=>p.gpu==null&&p.vram==null&&!('command' in p)))
 assert.ok(data.find(p=>p.pid===process.pid&&p.stamp===stamp))
 assert.equal(db.prepare('pragma integrity_check').get().integrity_check,'ok')
 console.log('Registry concurrency, lifecycle, provenance, identity, opt-in usage, privacy and conflicts passed')
}finally{db?.close();rmSync(root,{recursive:true,force:true,maxRetries:4})}
