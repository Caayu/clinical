import assert from 'node:assert/strict'
import fs from 'node:fs'
import {demoApi} from '../ui/src/demo.ts'
export const sizes=[[1366,768],[1920,1080],[2560,1440]]
export async function stage(browser,[width,height],legacy=false,options={}){
 const page=await browser.newPage({viewport:{width,height},timezoneId:'America/Sao_Paulo',locale:'en-US',serviceWorkers:'block',...options})
 page.setDefaultTimeout(4000)
 const issues=[]
 page.on('pageerror',e=>issues.push(e.message))
 await page.route('**/*', async route=>{
  const req=route.request(),u=new URL(req.url()),path=u.pathname
  if(u.origin==='http://demo.invalid'){
   if(legacy&&path.startsWith('/api/')){
    try{return await route.fulfill({json:demoApi(path.slice(5),req.postDataJSON())})}catch{}
   }
   const kind={'/':'text/html','/app.css':'text/css','/app.js':'text/javascript','/app.svg':'image/svg+xml'}[path]
   if(kind)return route.fulfill({contentType:kind+';charset=utf-8',body:fs.readFileSync((legacy?'.local/legacy':'ui/dist')+(path==='/'?'/index.html':path))})
  }
  issues.push('Unexpected request '+path)
  await route.abort()
 })
 async function load(suffix=''){
  await page.goto('http://demo.invalid/#demo'+suffix)
  await page.reload()
  await page.locator('h1').waitFor()
  await page.evaluate(()=>document.fonts.ready)
  if(legacy)await page.evaluate(()=>{const mark=document.createElement('b');mark.textContent='DEMO · SYNTHETIC';mark.style='position:fixed;left:4px;bottom:3px;padding:5px;background:black;color:#fff;z-index:300;font-size:10px';document.body.append(mark)})
  else await page.locator('.demo').waitFor({state:'attached'})
 }
 async function visit(i){await page.locator('aside button').nth(i).click();await page.waitForTimeout(i===7?500:150);check()}
 function check(){assert.deepEqual(issues,[])}
 await load()
 return {page,load,visit,check}
}
