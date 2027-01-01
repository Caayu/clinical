import {chromium} from '../ui/node_modules/playwright/index.mjs'
import {performance} from 'node:perf_hooks'
import {sizes,stage} from './stage.mjs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
const p95=a=>[...a].sort((x,y)=>x-y)[Math.ceil(a.length*.95)-1].toFixed(2)
try{
 const page=await browser.newPage()
 page.setDefaultTimeout(6000)
 const base='http://127.0.0.1:'+(process.env.CLINICAL_PORT||47631)
 if(process.argv.includes('--night'))await page.addInitScript(()=>localStorage.setItem('clinical.theme','night'))
 const errors=[]
 page.on('pageerror',e=>errors.push(e.name))
 for(const [width,height] of sizes){
  await page.setViewportSize({width,height})
  const samples=[]
  for(let r=0;r<5;r++){
   const t=performance.now()
   await page.goto(base)
   await page.locator('.meters strong').first().waitFor({timeout:5500})
   await page.evaluate(()=>document.fonts.ready)
   samples.push(performance.now()-t)
  }
  console.log(width,'first + 4 navigations ms',samples.map(Math.round))
 }
 for(const i of [1,2,3,4,5,6,7,8]){
  await page.locator('aside button').nth(i===9?10:i).click()
  await page.waitForTimeout(i===7?700:150)
  const target=page.locator('tbody tr,button.lane,.tile>button').first()
  if(await target.count()){
   await target.click()
   await page.waitForTimeout(100)
   await page.keyboard.press('Escape')
  }
 }
 assert.deepEqual(errors,[])
 await page.close()
 const {page:demo,visit,check}=await stage(browser,sizes[2])
 if(process.argv.includes('--night'))await demo.getByLabel('Night Shift').click()
 demo.setDefaultTimeout(6000)
 const cdp=await demo.context().newCDPSession(demo)
 const heap=async()=>{await cdp.send('HeapProfiler.collectGarbage');return Math.round((await cdp.send('Runtime.getHeapUsage')).usedSize/1048576*100)/100}
 await visit(5)
 const paths=await demo.evaluate(()=>{
  const samples=[],lines=document.querySelectorAll('.trace polyline')
  for(let i=0;i<80;i++){const t=performance.now();for(const line of lines)line.getTotalLength();samples.push(performance.now()-t)}
  return samples
 })
 const fps=await demo.evaluate(async()=>{
  const times=[]
  for(let i=0;i<100;i++)await new Promise(r=>requestAnimationFrame(t=>{times.push(t);scrollTo(0,i*6);r()}))
  return 99000/(times.at(-1)-times[0])
 })
 console.log('SVG geometry p95 ms',p95(paths),'scroll rAF',fps.toFixed(1))
 await visit(0)
 const input=await demo.evaluate(async()=>{
  const samples=[]
  for(let i=0;i<35;i++){
   const t=performance.now()
   document.querySelector('.meters button').click()
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
   samples.push(performance.now()-t)
   document.querySelector('dialog [aria-label=Close]').click()
   await new Promise(requestAnimationFrame)
  }
  return samples
 })
 const heaps=[]
 const thumbs=[]
 for(let r=0;r<15;r++){
  const t=performance.now()
  await demo.locator('aside button').nth(7).click()
  await demo.locator('.thumb img').first().waitFor()
  thumbs.push(performance.now()-t)
  await visit(0)
  if([0,4,9,14].includes(r))heaps.push(await heap())
 }
 check()
 console.log('dialog → 2 frames p95 ms',p95(input),'thumbnail first/warm p95 ms',thumbs.shift().toFixed(2),p95(thumbs),'post GC JS MiB',heaps)
}finally{await browser.close()}
