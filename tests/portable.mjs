import {execFileSync,spawn} from 'node:child_process'
import {resolve,join} from 'node:path'
import {mkdtempSync,mkdirSync,writeFileSync,rmSync,readFileSync} from 'node:fs'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {setTimeout as sleep} from 'node:timers/promises'
import {chromium} from '../ui/node_modules/playwright/index.mjs'
assert.ok(process.argv[2],'Pass an extracted portable Clinical directory')
const app=resolve(process.argv[2]),exe=join(app,'clinical.exe')
assert.deepEqual(readFileSync(join(app,'LICENSE')),readFileSync('LICENSE'))
mkdirSync('.local',{recursive:true})
const dir=mkdtempSync(resolve('.local','Clean install Ω ')),project=join(dir,'projects','My studio Ω'),home=join(dir,'database')
mkdirSync(project,{recursive:true})
writeFileSync(join(project,'package.json'),'{}')
writeFileSync(join(project,'report.md'),'# Synthetic report')
const port=process.env.CLINICAL_TEST_PORT||'47649',url='http://127.0.0.1:'+port
const env={...process.env,USERPROFILE:dir,LOCALAPPDATA:dir,CLINICAL_ROOT:join(dir,'projects'),CLINICAL_HOME:home,CLINICAL_PORT:port,CODEX_HOME:dir,CLAUDE_CONFIG_DIR:dir}
const cli=(...args)=>execFileSync(exe,args,{windowsHide:true,cwd:app,env,encoding:'utf8'}).trim()
assert.equal(JSON.parse(cli('status')).projects,0)
cli('scan')
assert.equal(JSON.parse(cli('status')).projects,1)
cli('checkpoint','DEMO-003',project,'running','Ready','Read the report')
assert.match(cli('resume','DEMO-003','compact'),/Read the report/)
const session=join(dir,'session.json')
writeFileSync(session,JSON.stringify({provider:'Codex',session:'smoke-test',model:'Fictional',project,operation:'DEMO-003',pid:String(process.pid),milestone:'Read the report'}))
cli('session','start_session',session)
const server=spawn(exe,['serve'],{cwd:app,windowsHide:true,stdio:'pipe',env})
let browser
try{
 assert.ok(String((await once(server.stdout,'data'))[0]).includes(url))
 assert.equal(await (await fetch(url+'/candidate')).text(),'clinical-004')
 browser=await chromium.launch({channel:'chrome'})
 const page=await browser.newPage()
 page.setDefaultTimeout(7000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.name))
 page.on('request',req=>{if(!req.url().startsWith(url)&&!req.url().startsWith('data:'))errors.push('remote')})
 await page.goto(url)
 await page.locator('h1').waitFor()
 await page.keyboard.press('Alt+2')
 await page.getByText('smoke-test',{exact:true}).first().waitFor()
 await page.locator('.registry tbody tr').first().click()
 await page.getByText("DEMO-003 · running",{exact:true}).first().waitFor()
 await page.keyboard.press('Escape')
 await page.getByRole('button',{name:'Process tree',exact:true}).click()
 await page.locator('.process-branch .link').first().waitFor()
 assert.deepEqual(errors,[])
 console.log('Clean portable project, CLI, real session, operation, process tree and local HTTP OK')
}finally{
 if(browser)await browser.close()
 if(server.exitCode===null){
  const closed=once(server,'exit')
  cli('stop')
  await closed
 }
 await sleep(5500)
 rmSync(dir,{recursive:true,force:true,maxRetries:5})
}
