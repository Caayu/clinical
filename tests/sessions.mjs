import {chromium} from '../ui/node_modules/playwright/index.mjs'
import {stage,sizes} from './stage.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const captures=process.argv.includes('--shots')
const browser=await chromium.launch({channel:'chrome'})
const dir='review/shots/'
if(captures)fs.mkdirSync(dir,{recursive:true})
try{
 for(const theme of ['day','night']){
  const {page,visit,check}=await stage(browser,sizes[0],false,{reducedMotion:'reduce'})
  if(theme==='night')await page.getByLabel('Night Shift').click()
  const button=name=>page.getByRole('button',{name,exact:true}).first()
  const capture=async name=>{
    await page.mouse.move(1,1)
    await page.waitForTimeout(140)
    if(captures)await page.screenshot({path:dir+'x-'+theme+'-'+name+'.png'})
  }
  await capture('vitals')
  await visit(1)
  const first=page.locator('.registry tr[data-key]').first()
  assert.equal(await page.locator('.registry tbody tr').count(),6)
  await capture('registry')
  await first.focus()
  await page.keyboard.press('Enter')
  await page.locator('dialog .signal-event').first().waitFor()
  await capture('inspection')
  await page.locator('.signal-event').last().scrollIntoViewIfNeeded()
  await capture('events')
  await page.keyboard.press('Escape')
  await page.waitForFunction(()=>document.activeElement?.dataset.key==='session-session-80')
  await button('Process tree').click()
  assert.ok(await page.locator('.process-branch:not(.session-axis)').count()>=7)
  await capture('tree')
  await page.locator('.process-branch button[aria-expanded]').first().click()
  await button('Timeline').click()
  await capture('timeline')
  await button('Conflicts').click()
  await capture('conflicts')
  await page.locator('.risk-row').first().click()
  await page.locator('dialog').waitFor()
  await page.keyboard.press('Escape')
  await visit(5)
  await page.getByLabel('History window').selectOption('60')
  await page.locator('.meters button').nth(2).click()
  await page.locator('dialog tbody tr').first().waitFor()
  await capture('gpu')
  await page.keyboard.press('Escape')
  await visit(7)
  await page.locator('summary').first().click()
  await page.getByLabel('Extension').fill('png')
  await page.locator('input[type=search]').first().fill('north')
  await page.waitForTimeout(420)
  await capture('search')
  for(const [width,height] of [...sizes,[780,680],[420,780]]){
   await page.setViewportSize({width,height})
   await page.keyboard.press("Alt+2")
   for(const name of ['Registry','Timeline','Process tree','Conflicts','Observed']){
    await button(name).click()
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' '+width)
   }
  }
  await page.setViewportSize({width:1920,height:1080})
  await page.evaluate(()=>document.body.style.zoom='1.5')
  await button('Registry').click()
  assert.ok(await first.isVisible())
  await page.keyboard.press('Control+k')
  await page.locator('.palette input').fill('session-80')
  await page.keyboard.press('Enter')
  await page.locator('dialog .session-title').waitFor()
  check()
  await page.close()
  console.log(theme,'session views, association tree, inspector, filters, keyboard and scale passed')
 }
}finally{await browser.close()}
