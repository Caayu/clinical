import {Client} from '../.local/client/node_modules/@modelcontextprotocol/sdk/dist/esm/client/index.js'
import {StdioClientTransport} from '../.local/client/node_modules/@modelcontextprotocol/sdk/dist/esm/client/stdio.js'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {resolve,join} from 'node:path'
import assert from 'node:assert/strict'
const home=mkdtempSync(join(tmpdir(),'Clinical SDK '))
const client=new Client({name:'clinical-integration',version:'1.0.0'})
const transport=new StdioClientTransport({command:resolve(process.argv[2]||'clinical.exe'),args:['mcp','--agent','sdk'],env:{...process.env,CLINICAL_HOME:home,CLINICAL_ROOT:home}})
try{
 await client.connect(transport)
 const {tools}=await client.listTools()
 assert.equal(tools.length,43)
 const session='sdk-session'
 for(const [method,args] of [['start_session',{provider:'SDK'}],['heartbeat',{}],['update_activity',{event:'e1',state:'running'}],['complete_session',{}],['get_session',{}]]){
  const result=await client.callTool({name:'clinical_'+method,arguments:{session,...args}})
  assert.equal(result.isError,false)
  if(method==='get_session')assert.equal(JSON.parse(result.content[0].text)[0].state,'completed')
 }
 console.log('SDK negotiation, schemas and STDIO lifecycle OK')
}finally{await client.close();rmSync(home,{recursive:true,force:true,maxRetries:5})}
