import {chromium} from '../ui/node_modules/playwright/index.mjs'
import {PNG} from '../ui/node_modules/pngjs/lib/png.js'
import {stage,sizes} from './stage.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const browser=await chromium.launch({channel:'chrome'})
try{
 const {page,visit,check,load}=await stage(browser,sizes[0],false,{reducedMotion:'reduce'})
 const violations=[]
 if(process.argv.includes('--night'))await page.getByLabel('Night Shift').click()
 const axe=fs.readFileSync('ui/node_modules/axe-core/axe.min.js','utf8')
 await page.addScriptTag({content:axe})
 for(let i=0;i<10;i++){
  await visit(i)
  const v=await page.evaluate(async()=> (await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]))
  if(v.length)violations.push([i,v])
 }
 await visit(0)
 const meter=page.locator('.meters button').first()
 await meter.focus()
 await page.keyboard.press('Enter')
 await page.locator('dialog .trace').focus()
 await page.keyboard.press('ArrowLeft')
 await page.locator('.tip').waitFor()
 await page.keyboard.press('Escape')
 await page.waitForFunction(()=>document.activeElement?.dataset.key==='metercpu')
 await page.keyboard.press('Control+k')
 await page.locator('.palette input').waitFor()
 await page.keyboard.press('Escape')
 await page.keyboard.press('Alt+3')
 await page.locator('.toolbar input').fill('meridian')
 await page.locator('tbody tr').first().press('Enter')
 await page.getByText('Expand',{exact:true}).click()
 await page.locator('.full').waitFor()
 await page.keyboard.press('Escape')
 await page.waitForFunction(()=>document.activeElement?.tagName==='TR')
 assert.equal(await page.locator('.toolbar input').inputValue(),'meridian')
 await visit(7)
 assert.ok(await page.locator('.tile').count()<=48)
 await page.locator('.pick').first().click()
 await page.locator('.pick').nth(1).click()
 await page.locator('.compare img').nth(1).waitFor()
 await page.locator('[type=range]').press('ArrowRight')
 assert.equal(await page.locator('[type=range]').inputValue(),'51')
 await page.getByText('Side by side').click()
 await page.locator('.compare.pair').waitFor()
 await visit(0)
 const leaks=[]
 for(const [width,height] of [...sizes,[960,540],[760,680],[420,780]]){
  await page.setViewportSize({width,height})
  for(let i=0;i<10;i++){
   await page.keyboard.press('Alt+'+((i+1)%10))
   await page.waitForTimeout(i===7?250:65)
   const over=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
   if(over>0)leaks.push([width,i,over])
  }
 }
 console.log('Overflow',leaks,'axe',JSON.stringify(violations))
 await page.setViewportSize({width:1366,height:768})
 await visit(0)
 await page.mouse.move(5,3)
 await page.waitForTimeout(500)
 const first=PNG.sync.read(await page.screenshot())
 await load()
 if(process.argv.includes('--night'))await page.getByLabel('Night Shift').click()
 await page.waitForTimeout(500)
 const second=PNG.sync.read(await page.screenshot())
 const changed=(a,b)=>a.reduce((sum,x,i)=>sum+(Math.abs(x-b[i])>12?1:0),0)/a.length
 assert.ok(changed(first.data,second.data)<.003,'unstable rendered frame')
 if(process.argv.includes('--golden')){
  const baseline=PNG.sync.read(fs.readFileSync(process.argv.includes('--night')?'docs/media/night.png':'docs/media/mission.png'))
  assert.ok(changed(second.data,baseline.data)<.01,'Vitals drift')
 }
 await load('-empty')
 await page.getByText('Windows telemetry unavailable.').waitFor()
 await load('-error')
 await page.locator('[role=alert]').waitFor()
 check()
 assert.deepEqual(leaks,[])
 assert.deepEqual(violations,[])
 console.log('Demo, focus, navigation, comparison, reflow, WCAG A/AA automated scan and stability OK')
}finally{await browser.close()}
