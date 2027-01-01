// Run with a portable directory or checkout. All state lives in a disposable home.
import {chromium} from '../ui/node_modules/playwright/index.mjs'
import {once} from 'node:events'
import {execFileSync,spawn} from 'node:child_process'
import {resolve,join} from 'node:path'
import {readFileSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const cwd=resolve(process.argv[2]||'.'),exe=join(cwd,'clinical.exe')
const dir=mkdtempSync(join(tmpdir(),'Usage acceptance '))
const port=process.env.CLINICAL_TEST_PORT||'47650'
const env={...process.env,CLINICAL_PORT:port,CLINICAL_HOME:dir,CLINICAL_ROOT:dir,USERPROFILE:dir,LOCALAPPDATA:dir,CLAUDE_CONFIG_DIR:dir,CODEX_HOME:dir}
const cli=(...args)=>execFileSync(exe,args,{env,cwd,windowsHide:true,encoding:'utf8'})
const stats=times=>{
 times.sort((a,b)=>a-b)
 const at=p=>Number(times[Math.ceil(p*times.length)-1].toFixed(2))
 return {n:times.length,p50:at(.5),p95:at(.95),p99:at(.99),max:at(1)}
}
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({viewport:{width:1920,height:1080}})
 p.setDefaultTimeout(8000)
 const errors=[],startups=[]
 p.on('pageerror',e=>errors.push(e.name))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.status())})
 p.on('request',r=>{if(!/^(data|file|blob):|^http:\/\/127\.0\.0\.1:/.test(r.url()))errors.push('network')})
 cli('status')
 for(let i=0;i<6;i++){
  const before=performance.now()
  const child=spawn(exe,['serve','--companion'],{cwd,env,windowsHide:true})
  const finished=once(child,'exit')
  const [ready]=await once(child.stdout,'data')
  assert(String(ready).includes(port))
  try{
   await p.goto('http://127.0.0.1:'+port+'/#usage')
   await p.locator('.u-welcome').waitFor()
   startups.push(performance.now()-before)
   await p.goto('about:blank')
  }finally{cli('stop');await finished}
 }
 console.log('Usage first response through empty state',startups.shift().toFixed(2),'warm',stats(startups))
 const local=file=>pathToFileURL(join(cwd,'review',file)).href
 await p.goto(local('demo.html')+'#demo-usage')
 await p.locator('.u-hit').first().waitFor()
 const times=await p.evaluate(async()=>{
  const points=Array.from(document.querySelectorAll('.u-hit'))
  const frames=[]
  for(let i=0;i<31;i++){
   const t=performance.now()
   points[i%points.length].focus()
   await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))
   frames.push(performance.now()-t)
  }
  return frames
 })
 console.log('Chart focus through two frames',stats(times))
 const counter=p.getByLabel('Token type',{exact:true})
 for(const width of [1366,2560]){
  await p.setViewportSize({width,height:1080})
  for(const metric of ['read','output']){
   await counter.selectOption(metric)
   await p.locator('.u-scope').waitFor()
   await p.locator('.u-hit').first().waitFor()
   const ranks=await p.locator('.u-three .u-rank').evaluateAll(cards=>cards.map(card=>{
    const bounds=card.getBoundingClientRect()
    return {top:bounds.top,height:bounds.height,bars:Array.from(card.querySelectorAll('button i'),n=>{
     const r=n.getBoundingClientRect()
     return [Math.round(r.left-bounds.left),Math.round(r.width),Math.round(r.top-bounds.top)]
    })}
   }))
   assert.equal(ranks.length,3)
   assert.equal(new Set(ranks.map(x=>x.top)).size,1)
   assert.equal(new Set(ranks.map(x=>x.height)).size,1)
   for(const x of ranks){
    assert(x.bars.length>0)
    assert.equal(new Set(x.bars.map(v=>v[0])).size,1)
    assert.equal(new Set(x.bars.map(v=>v[1])).size,1)
    assert.equal(x.bars[0][2],ranks[0].bars[0][2])
   }
  }
 }
 await p.getByRole('navigation',{name:'Usage views'}).getByRole('button',{name:'Models',exact:true}).click()
 assert.equal(await counter.inputValue(),'output')
 await p.locator('.u-scroll tbody tr').first().waitFor()
 await p.goto(local('usage.html'))
 const count=await p.locator('#scene option').count()
 assert(count>=131)
 assert.equal(await p.locator('#count').innerText(),count+' pending')
 await p.locator('main img').first().evaluate(img=>img.decode())
 await p.locator('#comment').fill('Test feedback')
 await p.getByRole('button',{name:'Request changes'}).click()
 const download=p.waitForEvent('download')
 await p.locator('#export').click()
 const results=JSON.parse(readFileSync(await (await download).path(),'utf8'))
 assert.equal(Object.values(results.ratings).filter(x=>x.state==='Request changes'&&x.comment==='Test feedback').length,1)
 assert.deepEqual(errors,[])
 console.log('Isolated gallery feedback and export passed',count)
}finally{await browser.close()}
