import {chromium} from '../ui/node_modules/playwright/index.mjs'
import {mkdirSync, readFileSync, writeFileSync, copyFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const root='review/usage',names=['Overview','Projects','Operations','Agents','Models','Calendar','Events','Data sources','Reconciliation']
mkdirSync(root,{recursive:true})
const url=pathToFileURL('review/demo.html').href+'#demo-usage'
const browser=await chromium.launch({channel:'chrome'})
const issues=[],times=[],records=[]
const path=(size,shift,name)=>root+'/'+size+'-'+shift+'-'+name+'.png'
const selectors=p=>p.getByRole('navigation',{name:'Usage views'})
async function tab(p,name){
 const t=performance.now()
 await selectors(p).getByRole('button',{name,exact:true}).click()
 await p.locator('.usage section').first().waitFor()
 await p.locator('.usage section[role=status]').waitFor({state:'detached'})
 await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))))
 times.push(performance.now()-t)
}
async function shoot(p,size,shift,name){
 await p.evaluate(()=>window.scrollTo(0,0))
 const dims=await p.evaluate(()=>[document.documentElement.scrollWidth,window.innerWidth])
 assert(dims[0]<=dims[1]+1,'Reflow '+size+' '+name+' '+dims)
 const filename=path(size,shift,name)
 await p.screenshot({path:filename,animations:'disabled',fullPage:true})
 records.push([size,shift,name])
}
try {
 for(const [width,height] of [[1366,768],[1920,1080],[2560,1440],[3440,1440],[430,860],[1280,720]]){
 const p=await browser.newPage({viewport:{width,height},timezoneId:'America/Sao_Paulo',reducedMotion:'reduce'})
 const size=width===1280?'zoom':width
 p.setDefaultTimeout(12000)
 p.on('pageerror',e=>issues.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))issues.push('unexpected network')})
 await p.goto(url);await p.evaluate(()=>document.fonts.ready)
 if(width===1280)await p.evaluate(()=>document.documentElement.style.zoom='200%')
 for(const shift of ['day','night']){
  if(shift==='night')await p.getByLabel('Night Shift').click()
  for(const [i,name] of names.entries()){
   await tab(p,name)
   if(name==='Calendar'){
    await p.getByLabel('Usage period').selectOption('365d')
    await p.locator('.u-year button:enabled').first().waitFor()
   }
   await shoot(p,size,shift,i)
   if(name==='Calendar'){await p.getByLabel('Usage period').selectOption('30d')}
  }
  if(width===1920){
   await tab(p,'Overview')
   await p.locator('.u-hit').nth(12).hover()
   await shoot(p,size,shift,'chart')
   await p.locator('.u-hit').nth(12).click()
   await p.locator('.u-year').first().waitFor()
   await shoot(p,size,shift,'drill')
   await p.locator('.u-form').getByText('Reset').click()
   await tab(p,'Overview')
   await p.getByRole('button',{name:'Budgets'}).click()
   await shoot(p,size,shift,'budget')
   await p.keyboard.press('Escape')
   await tab(p,'Data sources')
   await p.getByText('Import instructions').first().click()
   await shoot(p,size,shift,'import')
   await p.keyboard.press('Escape')
   await tab(p,'Events')
   await p.locator('.u-scroll td button').first().click()
   await shoot(p,size,shift,'event')
   await p.keyboard.press('Escape')
   await p.getByRole('button',{name:'Filters'}).click()
   await p.locator('[name=provider]').fill('OpenAI')
   await p.getByText('Apply',{exact:true}).click()
   await shoot(p,size,shift,'filter')
   await p.locator('.u-tag').first().click()
   await tab(p,'Overview')
   await p.evaluate(()=>{document.querySelector('.u-heat').scrollIntoView()})
   await p.screenshot({path:path(size,shift,'heat')})
   for(const state of ['empty','fault','wait','partial']){
    await p.goto(url+'-'+state);await p.reload()
    await p.waitForTimeout(750)
    if(shift==='night')await p.getByLabel('Night Shift').click()
    await shoot(p,size,shift,state)
   }
   await p.goto(url);await p.reload()
  }
 }
 await p.close()
 console.log(size,'OK')
 }
 assert.deepEqual(issues,[])
 if(process.argv.includes('--video')){
 const p=await browser.newPage({viewport:{width:1366,height:768},timezoneId:'America/Sao_Paulo',recordVideo:{dir:'.local/usage-video',size:{width:1366,height:768}}})
 await p.goto(url)
 await p.waitForTimeout(1400)
 for(let i=3;i<25;i+=3){await p.locator('.u-hit').nth(i).hover();await p.waitForTimeout(240)}
 await p.mouse.wheel(0,520);await p.waitForTimeout(1400);await p.mouse.wheel(0,-520)
 for(const name of ['Projects','Models','Calendar','Events','Reconciliation','Overview']){
  await tab(p,name)
  if(name==='Calendar')await p.getByLabel('Usage period').selectOption('365d')
  if(name==='Events')await p.getByLabel('Night Shift').click()
  await p.waitForTimeout(1400)
 }
 await p.close()
 await p.video().saveAs('docs/media/usage.webm')
 }
 copyFileSync(path(1920,'day',0),'docs/media/usage.png')
 copyFileSync(path(1920,'night',5),'docs/media/usage-calendar.png')
 writeFileSync('.local/usage-timings.json',JSON.stringify(times))
 console.log('Captured',records.length+2,'images')
}finally{await browser.close()}
