import {chromium} from '../ui/node_modules/playwright/index.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {performance} from 'node:perf_hooks'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true})
const page=await browser.newPage({viewport:{width:2560,height:1440}})
const url='http://127.0.0.1:'+(process.env.CLINICAL_PORT||47631)
const start=performance.now()
const server=spawn(resolve('clinical.exe'),['serve'],{windowsHide:true,stdio:'pipe'})
try{
 const [line]=await once(server.stdout,'data')
 assert.ok(String(line).includes(url),'Port in use or dashboard missing')
 console.log('Server ready (ms)',performance.now()-start)
 await page.goto(url)
 await page.locator('.overview .meters strong').first().waitFor({timeout:5000})
 await page.evaluate(()=>document.fonts.ready)
 console.log('Dashboard ready (ms)',performance.now()-start)
 await page.locator('aside button').nth(2).click()
 console.log('Rendered projects',await page.locator('tbody tr').count())
 await page.locator('aside button').nth(7).click()
 await page.getByRole('searchbox',{name:'Filter'}).fill('gallery')
 const result=page.waitForResponse(r=>r.url().endsWith('/api/catalog')&&r.request().postDataJSON().kind==='Gallery',{timeout:7000})
 await page.getByRole('combobox',{name:'Filter',exact:true}).selectOption('Gallery')
 const response=await result
 assert.ok(response.ok()&&Array.isArray(await response.json()))
 assert.equal(await page.locator('[role=alert]').count(),0)
 console.log('Gallery filter OK')
}finally{
 await browser.close()
 if(server.exitCode===null)server.kill()
}
