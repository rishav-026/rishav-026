import fs from 'node:fs'
import http from 'node:http'
const file='profile/Rishav-Kumar-Resume.pdf'
const pdf=fs.readFileSync(file).toString('base64')
const readme=fs.readFileSync('README.md','utf8').replace('href="'+file+'"','download="Rishav-Kumar-Resume.pdf" href="data:application/pdf;base64,'+pdf+'"')
const content=['dark','light'].map(theme=>{
 const panel=readme.replace(/<picture><source [^>]*><img width="([^"]*)" alt="([^"]*)" src="([^"]*)-light.svg"><\/picture>/g,(_,w,a,file)=>{
  const bytes=fs.readFileSync(file+'-'+theme+'.svg')
  return '<img width="'+w+'" alt="'+a+'" src="data:image/svg+xml;base64,'+bytes.toString('base64')+'">'
 })
 return '<main class="'+theme+'">'+panel+'</main>'
}).join('')
const html=`<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Rishav Kumar • Profile preview</title>
<style>
body{margin:0;background:#090610;color:#faf7ff;font:14px monospace;text-align:center}
body:has(#light:checked){background:#fff;color:#211433}
label{display:inline-block;margin:18px 3px;padding:9px 22px;border:1px solid #7777;border-radius:8px;cursor:pointer}
input{position:absolute;opacity:0}
input:checked+label{background:#7031bf;color:white}
input:focus-visible+label{outline:2px solid #888}
main{max-width:830px;margin:0 auto 24px;border:1px solid #8885;border-radius:8px;padding:2.5%;display:none}
#dark:checked~.dark,#light:checked~.light{display:block}
p{margin:0 0 1.5%;font-size:0;display:flex;align-items:center;justify-content:space-between}
p:last-child{margin:0}
a{display:contents}img{display:block}a:focus img{outline:2px dashed currentColor}
</style><input name="theme" type="radio" id="dark" checked><label for="dark">Dark</label><input name="theme" type="radio" id="light"><label for="light">Light</label>${content}</html>`
fs.writeFileSync('preview.html',html)
http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html)}).listen(4194,'127.0.0.1',()=>console.log('http://127.0.0.1:4194'))
