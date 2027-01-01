import {chromium} from '../ui/node_modules/playwright/index.mjs'
import {cpus} from 'node:os'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({viewport:{width:2560,height:1440}})
 const logs=[]
 p.on('request',r=>{if(r.url().endsWith('/api/live'))logs.push(Date.now())})
 const session=await p.context().newCDPSession(p)
 const host=await browser.newBrowserCDPSession()
 const cpu=async()=> (await host.send('SystemInfo.getProcessInfo')).processInfo.reduce((total,p)=>total+p.cpuTime,0)
 await p.goto('http://127.0.0.1:'+(process.env.CLINICAL_PORT||47635))
 await p.locator('.meters strong').first().waitFor({timeout:6000})
 for(const [shift,label] of [['day','Day Shift'],['night','Night Shift']]){
  await p.getByLabel(label).click()
  await p.reload()
  await p.waitForFunction(s=>document.documentElement.dataset.shift===s,shift)
  await p.waitForTimeout(500)
  const initial=logs.length
  const start=Date.now(),first=await cpu()
  await p.waitForTimeout(12100)
  const percent=100*(await cpu()-first)/((Date.now()-start)/1000)/cpus().length
  console.log(shift,'Chrome total CPU %',percent.toFixed(3),'JS MiB',((await session.send('Runtime.getHeapUsage')).usedSize/1048576).toFixed(1),'live requests',logs.length-initial)
 }
 await p.getByLabel('System preference').click()
 await p.emulateMedia({colorScheme:'light'})
 await p.waitForFunction(()=>document.documentElement.dataset.shift==='day')
 await p.emulateMedia({colorScheme:'dark'})
 await p.waitForFunction(()=>document.documentElement.dataset.shift==='night')
 await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))})
 const before=logs.length
 await p.waitForTimeout(12000)
 assert.equal(logs.length,before)
 await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))})
 await p.waitForTimeout(600)
 assert.ok(logs.length>before)
 console.log('System preference, persisted shift and synthetic visibility transition OK')
}finally{await browser.close()}
