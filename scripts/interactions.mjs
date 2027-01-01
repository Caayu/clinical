import {chromium} from '../ui/node_modules/playwright/index.mjs'
import {stage,sizes} from '../tests/stage.mjs'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const dir='review/shots/'
fs.mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
try{
 const offline=await browser.newPage()
 const urls=[]
 offline.on('request',r=>urls.push(r.url()))
 await offline.goto(pathToFileURL('review/demo.html').href)
 await offline.locator('.meters strong').first().waitFor({timeout:5000})
 await offline.locator('aside button').nth(7).click()
 await offline.locator('.thumb img').first().waitFor({timeout:5000})
 assert.equal(urls.length,1)
 await offline.close()
 const video=process.argv.includes('--video')
 const {page,visit,load,check}=await stage(browser,sizes[1],false,video?{recordVideo:{dir:'.local/film',size:{width:1280,height:720}}}:{})
 const capture=async name=>{
  await page.waitForTimeout(video?1150:350)
  check()
  await page.screenshot({path:dir+'x-'+name+'.png',animations:'disabled'})
 }
 const esc=async()=>{await page.keyboard.press('Escape');await page.waitForTimeout(200)}
 await page.waitForTimeout(video?1700:400)
 await page.locator('.meters button').first().click()
 await page.locator('.drawer .trace').hover()
 await capture('pulse')
 await esc()
 await page.locator('button.lane').first().click()
 await capture('drawer')
 await page.getByText('Expand').click()
 await page.locator('.event').last().scrollIntoViewIfNeeded()
 await capture('events')
 await esc()
 await page.getByText('Kanban',{exact:true}).click()
 await capture('board')
 await visit(2)
 await page.getByText('Relationships',{exact:true}).click()
 await page.locator('.families .item').first().click()
 await capture('tree')
 await page.keyboard.press('Control+k')
 await capture('palette')
 await esc()
 if(video){
  await visit(1)
  await page.waitForTimeout(900)
  await page.locator('.registry tbody tr').first().click()
  await page.waitForTimeout(1200)
  await esc()
  for(const name of ['Timeline','Process tree','Conflicts']){
   await page.getByRole('button',{name,exact:true}).first().click()
   await page.waitForTimeout(1000)
  }
 }
 await visit(7)
 await page.locator('.pick').first().click()
 await page.locator('.pick').nth(1).click()
 await page.locator('.compare img').nth(1).waitFor()
 if(video){
  const r=await page.locator('.compare input').boundingBox()
  await page.mouse.move(r.x+r.width/2,r.y+8)
  await page.mouse.down()
  for(const x of [.22,.8,.46])await page.mouse.move(r.x+x*r.width,r.y+8,{steps:32})
  await page.mouse.up()
 }
 await capture('compare')
 await page.getByText('Side by side').click()
 await capture('pair')
 await page.getByLabel('Night Shift').click()
 await visit(5)
 await page.waitForTimeout(video?1500:200)
 await page.getByLabel('Day Shift').click()
 await visit(0)
 await page.getByText('New operation',{exact:true}).click()
 await capture('editor')
 await esc()
 await load('-empty')
 await capture('empty')
 await load('-error')
 await capture('error')
 check()
 const recording=page.video()
 await page.context().close()
 if(video)await recording.saveAs('docs/media/tour.webm')
}finally{await browser.close()}
