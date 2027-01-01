import {chromium} from '../ui/node_modules/playwright/index.mjs'
import {marked} from '../ui/node_modules/marked/lib/marked.esm.js'
import fs from 'node:fs'
const media='docs/media/',shots='review/shots/'
fs.mkdirSync(media,{recursive:true})
const mark=fs.readFileSync('ui/src/mark.svg','utf8')
const type=fs.readFileSync('ui/src/fonts/SemiBold.woff2').toString('base64')
const browser=await chromium.launch({channel:'chrome'})
const page=await browser.newPage()
await page.route('**/*',r=>r.abort())
async function draw(name,width,height,html){
 await page.setViewportSize({width,height})
 await page.setContent('<style>@font-face{font-family:Kinky;src:url(data:font/woff2;base64,'+type+')}*{box-sizing:border-box}body{margin:0;background:#090909;color:#e3e1dd;font:24px Kinky;overflow:hidden}svg{display:block}</style>'+html)
 await page.evaluate(()=>document.fonts.ready)
 await page.screenshot({path:name+'.png'})
}
try{
 const svg=name=>fs.readFileSync('docs/brand/'+name+'.svg','utf8')
 const size=(s,n)=>s.replace('<svg ','<svg width="'+n+'" ')
 const scaled=(s,n)=>'<div style="width:'+n+'px">'+s+'</div>'
 const white='<style>body{background:#fff;color:#17191d}</style>'
 const print='<style>body{background-color:#fff;background-image:linear-gradient(#c5ced637 1px,transparent 1px),linear-gradient(90deg,#c5ced637 1px,transparent 1px);background-size:28px 28px;color:#17191d}</style>'
 for(const [name,h] of [['banner',340],['social',640]]){
  const lines=Array.from({length:30},(_,i)=>'<path d="M815 '+(55+i*10)+' C940 '+(55+i*10)+' 910 '+(350-i*8)+' 1040 '+(350-i*8)+' S1160 '+(55+i*10)+' 1300 '+(55+i*10)+'" stroke="#d71935" stroke-width="1.7" fill="none"/>').join('')
  await draw(media+name,1280,h,print+'<div style="display:grid;gap:20px;align-content:center;height:100vh;margin-left:66px">'+scaled(svg('day'),615)+'<div style="font:500 28px Segoe UI">Monitor the pulse of your development.</div><div style="color:#ba1130;font-size:22px">Written in Blood.</div></div><svg style="position:absolute;top:'+(h/2-200)+'px;left:0" width="1280" height="400">'+lines+'</svg>')
 }
 const icons=[]
 for(const n of [16,24,32,48,64,128,256,512]){
  await draw(media+'icon-'+n,n,n,white+size(mark,n))
  if(n<=256)icons.push([n,fs.readFileSync(media+'icon-'+n+'.png')])
 }
 fs.copyFileSync(media+'icon-256.png',media+'icon.png')
 const header=Buffer.alloc(6+icons.length*16)
 header.writeUInt16LE(1,2);header.writeUInt16LE(icons.length,4)
 let offset=header.length
 icons.forEach(([n,bytes],i)=>{
  const start=6+16*i
  header[start]=header[start+1]=n%256
  header.writeUInt16LE(1,start+4);header.writeUInt16LE(32,start+6);header.writeUInt32LE(bytes.length,start+8);header.writeUInt32LE(offset,start+12);offset+=bytes.length
 })
 fs.writeFileSync(media+'clinical.ico',Buffer.concat([header,...icons.map(i=>i[1])]))
 for(const [i,title] of ['Wave C','Caliper','Circulation','Wordmark','Aperture'].entries()){
  const id='abcde'[i],symbol=svg(id)
  let panel=''
  for(const dark of [false,true]){
   const ink=dark?'#ff566c':'#d71935',color=dark?'#ffffff':'#17191d'
   const graphic=symbol.replaceAll('#d71935',ink)
   panel+='<div style="width:50%;height:100%;display:flex;flex-direction:column;justify-content:space-between;background:'+(dark?'#090909':'white')+';color:'+color+';padding:38px"><div>'+id.toUpperCase()+'   /   '+title+'  ·  '+(dark?'Night':'Day')+' Shift</div><div style="align-self:center">'+scaled(graphic,300)+'</div><div style="display:flex;align-items:center;gap:25px">'+scaled(graphic,96)+scaled(svg('wordmark').replace('#17191D',color),410)+'</div><div style="display:flex;gap:46px;align-items:center">'+[16,24,32,48,64,128].map(n=>scaled(graphic,n)).join('')+'</div></div>'
  }
  await draw(shots+'x-logo'+id.toUpperCase(),1600,930,'<div style="display:flex;height:100vh">'+panel+'</div>')
 }
 await draw(shots+'x-brand',1520,860,white+'<div style="padding:60px">'+scaled(svg('day'),700)+'<div style="display:flex;align-items:center;gap:28px">'+[16,24,32,48,64,128,256,512].map(n=>scaled(mark,n)).join('')+'</div>Icon sizes · 16 / 24 / 32 / 48 / 64 / 128 / 256 / 512</div>')
 const {execFileSync}=await import('node:child_process')
 const help=execFileSync('./clinical.exe',['--help'],{encoding:'utf8'})
 await draw(shots+'x-cli',1366,768,'<pre style="font:24px/2 Kinky;padding:68px;white-space:pre-wrap"><span style="color:#ff5265">&gt; clinical --help</span>\n'+help.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</pre>')
 fs.copyFileSync(media+'banner.png',shots+'x-banner.png')
 for(const [a,b] of [['x-day-registry','registry'],['x-night-tree','processes'],['1366-n-0','night'],['1366-a-0','before'],['1366-b-0','mission'],['1920-b-0','wide'],['1366-b-7','artifacts'],['x-drawer','inspector']])fs.copyFileSync(shots+a+'.png',media+b+'.png')
 fs.copyFileSync(media+'social.png',shots+'x-social.png')
 // Only synthetic observations documented in SEARCH.md belong on the public comparison.
 const results=[['10,000',7.99,'99 ms','1.4'],['100,000',6.80,'755 ms','14.2'],['460,000',6.43,'5.43 s','64.2'],['1,000,000',7.80,'17.53 s','137.8']]
 const rows=results.map(([size,ms,build,cost])=>'<section><b>'+size+'</b><div class="track"><div style="width:'+ms*10+'%"></div></div><b>'+ms.toFixed(2)+'</b><span>'+build+'</span><span>+'+cost+'</span></section>').join('')
 await draw(shots+'x-performance',1600,900,`<style>
 main{padding:72px 82px;background:#fff;color:#17191d;min-height:100vh}
 header,.legend,footer{color:#555d67;font-size:20px;letter-spacing:.6px}
 h1{font-size:54px;letter-spacing:-2px;margin:28px 0}
 .legend,section{display:grid;grid-template-columns:240px 1fr 154px 160px 190px;align-items:center;gap:28px;border-bottom:1px solid #dce0e4;height:87px;text-align:right}
 section>:first-child,.legend>:first-child{text-align:left}
 .track{height:16px;background:#eff1f4}.track>div{height:100%;background:#d71935}
 footer{margin-top:36px;line-height:1.7}
 </style><main><header>CLINICAL &nbsp; / &nbsp; 003 &nbsp; + &nbsp; SYNTHETIC INVENTORY &nbsp; / &nbsp; WINDOWS X64</header>
 <h1>Rare path lookup</h1>
 <div class="legend"><span>Paths</span><span>Warm request · 0–10 ms</span><span>P95 (ms)</span><span>Build</span><span>DB (MiB)</span></div>
 ${rows}<footer>460K · 0.2 baseline 292.20 ms (one warm request) → 0.3 alpha 6.43 ms (P95 of 31)<br>
 Same literal and hardware. Separate runs. Index size includes secondary indexes.<br>
 Source &nbsp; / &nbsp; tests/search.mjs &nbsp; · &nbsp; docs/SEARCH.md</footer></main>`)
 const readme=marked.parse(fs.readFileSync('README.md','utf8')).replace(/<img src="https:[^>]*alt="([^"]+)"[^>]*>/g,'<span>$1</span>').replace(/src="(?:\.\/)?docs\/media\/([a-z]+\.png)"/g,(_,file)=>'src="data:image/png;base64,'+fs.readFileSync(media+file).toString('base64')+'"')
 await page.setViewportSize({width:1250,height:940})
 await page.setContent('<style>body{background:#0d1117;color:#e6edf3;margin:0 auto;width:970px;font:16px/1.6 Segoe UI,Arial;padding:30px}img{max-width:100%}a{color:#70baff}h1,h2{border-bottom:1px solid #333;padding:6px 0}pre{background:#151b23;padding:14px;white-space:pre-wrap}code{font-family:Consolas,monospace}td,th{border:1px solid #343b44;padding:6px}table{border-collapse:collapse}</style>'+readme)
 await page.screenshot({path:shots+'x-readme.png',fullPage:true})
}finally{await browser.close()}
