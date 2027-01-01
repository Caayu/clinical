import {chromium} from '../ui/node_modules/playwright/index.mjs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try {
 const p=await browser.newPage()
 const dir=resolve(process.argv[2]||'.','review')
 const errors=[]
 p.on('pageerror',e=>errors.push(e.name))
 p.on('request',r=>{if(!r.url().startsWith('file:'))errors.push('remote request')})
 await p.goto(pathToFileURL(resolve(dir,'index.html')).href)
 p.setDefaultTimeout(5000)
 assert.equal(await p.locator('#count').textContent(),'44 pendentes')
 const options=await p.locator('#piece option').allTextContents()
 for(const [i,label] of options.entries()){
  await p.locator('#piece').selectOption({label})
  for(const width of i<10?[1366,1920,2560]:[0]){
   if(width)await p.locator('#resolution').selectOption(String(width))
   const widths=await p.evaluate(async()=>Promise.all(Array.from(document.images,async image=>{await image.decode();return image.naturalWidth})))
   if(width)assert.deepEqual(widths,[width,width])
   else assert.ok(widths.length===1&&widths[0]>0)
  }
 }
 await p.locator('#zoom').click()
 await p.getByText('Solicitar refinamento',{exact:true}).click()
 await p.locator('#notes').fill('Synthetic review')
 await p.reload()
 const pending=p.waitForEvent('download')
 await p.locator('#download').click()
 const exportFile=await pending
 const {ratings}=JSON.parse(readFileSync(await exportFile.path(),'utf8'))
 assert.equal(ratings.readme.comment,'Synthetic review')
 assert.equal(ratings.readme.state,'Solicitar refinamento')
 assert.equal(Object.keys(ratings).length,44)
 await p.goto(pathToFileURL(resolve(dir,'demo.html')).href)
 await p.locator('.meters strong').first().waitFor()
 await p.getByText('Nova operação').click()
 await p.locator('[name=id]').fill('LOCAL-001')
 await p.locator('form button').click()
 await p.getByText('LOCAL-001',{exact:true}).first().waitFor()
 await p.reload()
 await p.locator('button.lane').first().waitFor()
 assert.equal(await p.getByText('LOCAL-001',{exact:true}).count(),0)
 assert.deepEqual(errors,[])
 console.log('74 local images, 44 pending reviews, isolated export and demo reset OK')
}finally{await browser.close()}
