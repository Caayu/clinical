import {mkdirSync,writeFileSync,copyFileSync,rmSync} from 'node:fs'
import {dirname} from 'node:path'
import {stripTypeScriptTypes} from 'node:module'
import {layout,file,base,origin} from './layout.ts'
import {workspace,collision,handoff,renders} from './workspace.ts'
import {engineering,performance} from './engineering.ts'
import {docs,install,setup} from './guides.ts'
import {hero} from './hero.ts'
import {demo} from './demo.ts'
export function write(path:string,content:string){
 mkdirSync(dirname(path),{recursive:true})
 writeFileSync(path,content)
}
rmSync('dist',{recursive:true,force:true})
const emit=(path:string,content:string)=>write('dist/'+path,content)
const offline=demo(file('../review/demo.html'))
emit('demo/index.html',offline.html)
emit('demo/demo.css',offline.style+'\n'+file('src/demo.css'))
emit('demo/demo.js',offline.script)
const inter='../ui/node_modules/@fontsource-variable/inter/'
for(const [name,path] of Object.entries({
 'inter.woff2':inter+'files/inter-latin-wght-normal.woff2','inter-license.txt':inter+'LICENSE',
 'mono.woff2':'../ui/src/fonts/Regular.woff2','condensed.woff2':'../ui/src/fonts/CondensedMedium.woff2',
 'openmono-license.txt':'../ui/src/fonts/OFL.txt','mark.svg':'../docs/brand/a.svg'
}))copyFileSync(path,'dist/'+name)
emit('site.css',['tokens','hero','story','engineering'].map(name=>file('src/'+name+'.css')).join('\n'))
for(const name of ['theme','site'])emit(name+'.js',stripTypeScriptTypes(file('src/'+name+'.ts')))
for(const [i,style] of ['precision','lineage','living'].entries()){
 const key='abc'[i]
 write(`review-output/${key}/index.html`,layout(key+'/',style+' · Clinical',hero(key),style))
}
emit('index.html',layout('','Clinical · Monitor the pulse of your development',hero()+workspace+collision+handoff+engineering+performance+install))
emit("install/index.html",layout("install/","Get Clinical ? Windows installation",setup,"","Build Clinical from source on Windows 11 x64, run the CLI, and configure local MCP clients."))
emit("docs/index.html",layout("docs/","Documentation ? Clinical",docs,"","Guides to installation, checkpoints, agents, scheduling, privacy, and contributing to Clinical."))
emit('render-a.svg',renders[0]);emit('render-b.svg',renders[1])
emit('404.html',layout('404.html','Page not found · Clinical',`<section class="wrap lost"><h1>Page not found.</h1><a href="${base}">Return to Clinical</a></section>`))
emit('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['','demo/','docs/','install/'].map(path=>`<url><loc>${origin+base+path}</loc></url>`).join('')}</urlset>`)
