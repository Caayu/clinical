import {execFileSync,spawnSync} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {join,resolve} from 'node:path'
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
const exe=resolve('clinical.exe')
const tmp=mkdtempSync(join(tmpdir(),'Clinical migration Ω '))
const src=join(tmp,'old'),dst=join(tmp,'new')
const env={...process.env,CONDUCTOR_HOME:src,CONDUCTOR_ROOT:tmp,USERPROFILE:tmp}
delete env.CLINICAL_HOME
delete env.CLINICAL_ROOT
const cli=(...args)=>execFileSync(exe,args,{env,encoding:'utf8',windowsHide:true}).trim()
cli('status')
const old=join(src,'conductor.sqlite'),next=join(dst,'clinical.sqlite')
const before=new DatabaseSync(old)
before.exec("PRAGMA journal_mode=WAL; INSERT INTO settings VALUES('custom','Ω'); INSERT INTO artifacts VALUES('sample','fixture','Imagem',42)")
env.CLINICAL_HOME=dst
const snapshot=readFileSync(old)
assert.match(cli('migrate'),/Verified/)
assert.deepEqual(readFileSync(old),snapshot)
assert.equal(JSON.parse(cli('artifacts','','Image')).length,1)
const copy=new DatabaseSync(next)
assert.equal(copy.prepare("SELECT value FROM settings WHERE key='custom'").get().value,'Ω')
copy.exec("UPDATE settings SET value='local' WHERE key='custom'")
assert.match(cli('migrate'),/exists/)
assert.equal(copy.prepare("SELECT value FROM settings WHERE key='custom'").get().value,'local')
assert.equal(before.prepare("SELECT value FROM settings WHERE key='custom'").get().value,'Ω')
copy.close()
before.close()
const rpc=(legacy,method,name)=>JSON.parse(execFileSync(exe,['mcp',...(legacy?['--legacy']:[])],{env,input:JSON.stringify({jsonrpc:'2.0',id:1,method,params:{name,arguments:{}}})+'\n',encoding:'utf8'})).result
assert.ok(rpc(true,'tools/list').tools.every(t=>t.name.startsWith('conductor_')))
assert.ok(rpc(false,'tools/list').tools.every(t=>t.name.startsWith('clinical_')))
assert.equal(rpc(false,'tools/call','conductor_status').isError,false)
assert.equal(rpc(false,'tools/call','conductor_reserve').isError,true)
env.CONDUCTOR_HOME=join(tmp,'bad')
env.CLINICAL_HOME=join(tmp,'empty')
mkdirSync(env.CONDUCTOR_HOME)
writeFileSync(join(env.CONDUCTOR_HOME,'conductor.sqlite'),'bad')
assert.notEqual(spawnSync(exe,['migrate'],{env}).status,0)
assert.ok(!existsSync(join(env.CLINICAL_HOME,'clinical.sqlite')))
console.log('Legacy env, live WAL snapshot, no overwrite, rollback, malformed input and MCP names OK')
