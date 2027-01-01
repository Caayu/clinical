import {chromium} from '../ui/node_modules/playwright/index.mjs'
import {stage,sizes} from '../tests/stage.mjs'
import fs from 'node:fs'
const dir='review/shots/'
fs.mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
try{
for(const size of sizes){
 for(const legacy of [false,true]){
  if(legacy&&process.argv.includes('--new'))continue
  const {page,visit,check}=await stage(browser,size,legacy)
  for(let i=0;i<10;i++){
   await visit(i)
   await page.mouse.move(1,1)
   await page.waitForTimeout(150)
   await page.screenshot({path:dir+[size[0],legacy?'a':'b',i].join('-')+'.png',animations:'disabled'})
  }
  check()
  console.log(size[0],legacy?'old':'new','OK')
  await page.close()
 }
}
}finally{await browser.close()}
