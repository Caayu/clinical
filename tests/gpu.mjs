import {chromium} from '../ui/node_modules/playwright/index.mjs'
import {DatabaseSync} from 'node:sqlite'
import {execFile,execFileSync} from 'node:child_process'
import {promisify} from 'node:util'
import {join,resolve} from 'node:path'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {setTimeout as sleep} from 'node:timers/promises'
import assert from 'node:assert/strict'
const home=mkdtempSync(join(tmpdir(),'Clinical GPU '))
const env={...process.env,CLINICAL_HOME:home,CLINICAL_ROOT:home}
const run=promisify(execFile)
const tasks=[]
const exe=resolve(process.argv[2]||'clinical.exe')
async function own(){
 const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11','--autoplay-policy=no-user-gesture-required']})
 const page=await browser.newPage()
 const protocol=await browser.newBrowserCDPSession()
 await page.route('**/*',r=>r.request().url().endsWith('/tour.webm')?r.fulfill({path:resolve('docs/media/tour.webm'),contentType:'video/webm'}):r.fulfill({contentType:'text/html',body:'<canvas width="512" height="512"></canvas><video muted loop></video>'}))
 await page.goto('http://127.0.0.1:47579/')
 const device=(await protocol.send('SystemInfo.getInfo')).gpu.devices[0]
 console.log('Adapter vendor ID',device.vendorId)
 tasks.push({browser,page,protocol})
 return page
}
async function workload(page,mode){
 return await page.evaluate(async mode=>{
  clearInterval(window.loop)
  const video=document.querySelector('video')
  video.pause()
  if(mode==='video'){
   video.src='/tour.webm'
   await video.play()
   return 'playing'
  }
  if(mode==='compute'){
   const adapter=await navigator.gpu?.requestAdapter()
   if(!adapter)return 'unavailable'
   const device=await adapter.requestDevice()
   const code='@group(0) @binding(0) var<storage, read_write> a:array<f32>; @compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3<u32>){var x=f32(id.x);for(var i=0;i<128;i++){x=sin(x+0.31);} a[id.x]=x;}'
   const pipeline=device.createComputePipeline({layout:'auto',compute:{module:device.createShaderModule({code}),entryPoint:'main'}})
   const buffer=device.createBuffer({size:65536*4,usage:GPUBufferUsage.STORAGE})
   const group=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer}}]})
   window.loop=setInterval(()=>{
    const encoder=device.createCommandEncoder(),pass=encoder.beginComputePass()
    pass.setPipeline(pipeline);pass.setBindGroup(0,group);pass.dispatchWorkgroups(1024);pass.end()
    device.queue.submit([encoder.finish()])
   },100)
   return 'WebGPU'
  }
  const gl=document.querySelector('canvas').getContext('webgl2')
  if(!gl)return 'unavailable'
  const program=gl.createProgram()
  for(const [kind,src] of [[gl.VERTEX_SHADER,'void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}'],[gl.FRAGMENT_SHADER,'precision highp float; out vec4 o; void main(){float x=gl_FragCoord.x;for(int i=0;i<40;i++){x=sin(x+0.1);}o=vec4(x,x,x,1.);}']]){
   const shader=gl.createShader(kind)
   gl.shaderSource(shader,'#version 300 es\n'+src);gl.compileShader(shader);gl.attachShader(program,shader)
  }
  gl.linkProgram(program);gl.useProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Render program failed')
  window.loop=setInterval(()=>{gl.drawArrays(gl.TRIANGLES,0,3);gl.flush()},100)
  return 'WebGL2'
 },mode)
}
async function sample(mode){
 await sleep(1000)
 const ids=await Promise.all(tasks.map(async({protocol})=>(await protocol.send('SystemInfo.getProcessInfo')).processInfo.find(p=>p.type.toLowerCase()==='gpu')?.id))
 assert.ok(ids.every(Boolean))
 const [ref]=await Promise.all([run('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File','tests/gpu-reference.ps1',ids.join(',')],{windowsHide:true}),run(exe,['sample'],{env,windowsHide:true})])
 const db=new DatabaseSync(join(home,'clinical.sqlite'),{readOnly:true})
 const list=JSON.parse(db.prepare("select value from cache where key='processes'").get().value)
 db.close()
 const other=JSON.parse(ref.stdout)
 console.log(mode,JSON.stringify(ids.map((id,i)=>{
  const p=list.find(p=>p.pid===id)
  assert.ok(p?.stamp&&p.stamp!=='0')
  assert.ok(p.gpu==null||p.gpu<=1000)
  return {gpu:p.gpu==null?null:p.gpu/10,vram:p.vram,shared:p.shared,engine:p.engine,reference:other[i]}
 })))
}
try{
 const first=await own()
 await sample('idle')
 for(const mode of ['render','compute','video']){
  console.log(mode,await workload(first,mode))
  await sample(mode)
 }
 await workload(first,'render')
 await workload(await own(),'compute')
 await sample('simultaneous')
 execFileSync(exe,['config','processGpu','0'],{env})
 await sample('disabled')
}finally{
 await Promise.all(tasks.map(t=>t.browser.close()))
 rmSync(home,{recursive:true,force:true,maxRetries:3})
}
