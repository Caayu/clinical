import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const asset=file=>readFileSync('ui/dist/app.'+file,'utf8')
const js=asset('js').replaceAll('/app.svg','data:image/svg+xml;base64,'+Buffer.from(asset('svg')).toString('base64')).replaceAll('</script','<\\/script')
mkdirSync('review',{recursive:true})
writeFileSync('review/demo.html',`<!doctype html><html lang="pt-BR" data-demo><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; font-src data:; img-src data:; script-src 'unsafe-inline'; connect-src 'none'; form-action 'none'; base-uri 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Conductor · Demo offline</title><style>${asset('css')}</style>
<div id="root"></div><script type="module">${js}</script></html>`)
