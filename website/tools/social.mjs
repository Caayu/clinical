import {launch,ready} from './browser.mjs'
import {serve} from './server.mjs'
const server=await serve(true)
const browser=await launch()
try{
 const page=await browser.newPage({timezoneId:'UTC',locale:'en-US',reducedMotion:'reduce'})
 for(const mobile of [false,true]){
  await page.setViewportSize(mobile?{width:430,height:730}:{width:1520,height:850})
  await ready(page,server.url+'/clinical/demo/')
  await page.locator('.meters strong').first().waitFor()
  await page.addStyleTag({content:'.web-banner{display:none}#root aside{top:0}'})
  for(const shift of ['day','night']){
    await page.getByRole('button',{name:shift+' shift'}).click()
    await page.evaluate(()=>document.fonts.ready)
    await page.screenshot({path:'dist/'+(mobile?'mobile':'vitals')+'-'+shift+'.png'})
  }
 }
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:width===1440?900:844})
  for(const key of ['a','b','c']){
   await ready(page,server.url+'/review/'+key+'/')
   await page.screenshot({path:'review-output/'+key+width+'.png'})
  }
 }
}finally{await browser.close();server.close()}
