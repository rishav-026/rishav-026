import fs from 'node:fs'
import sharp from 'sharp'
import subset from 'subset-font'
import * as icons from 'simple-icons'
import {createHash} from 'node:crypto'
import c from './config.json' with {type:'json'}
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const random=i=>Math.abs(Math.sin(i*431.77+72)*137.41)%1
const input='profile/data/github.json',dir='profile/cards/'
fs.mkdirSync(dir,{recursive:true})
const cached=fs.existsSync(input)&&JSON.parse(fs.readFileSync(input))
const sample=!cached||cached.username!==c.username
const data=sample?{commits:384,prs:32,issues:17,stars:68,repos:41,followers:56,
  languages:[['Python',36,'#4288ca'],['TypeScript',26,'#38bdf8'],['JavaScript',18,'#eab62e'],['Java',12,'#ea6638'],['CSS',5,'#ac81f0'],['Other',3,'#9c8888']],
  days:Array.from({length:365},(_,i)=>[new Date(Date.UTC(2025,11,28+i)).toISOString().slice(0,10),i>=212&&i<238?4:Math.floor(random(i)**2*8)])}:cached
const font=fs.readFileSync('node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-600-normal.woff2')
const p=c.photo
const pixels=await sharp('profile/'+p.file).rotate().extract({left:p.left,top:p.top,width:p.size,height:p.size}).greyscale().resize(40,40).raw().toBuffer()
const glyphs={A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[15,16,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,21,19,17,17,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31]}
const css=`
text{font-family:JB,monospace}
@media(prefers-reduced-motion:no-preference){
 .pop,.flip,.fall,.draw,.shine,.noise,.lit{transform-box:fill-box;transform-origin:center;animation:pop 12s var(--d,0s) infinite both}
 .flip{animation-name:flip}.fall{animation-name:fall}.draw{animation-name:draw;transform-origin:top}.shine{animation-name:shine}.noise{animation-name:noise}.lit{animation-name:lit}
 @keyframes pop{0%,96%,100%{opacity:0;transform:scale(.45)}2%,89%{opacity:1;transform:scale(1)}}
 @keyframes flip{0%,96%,100%{opacity:0;transform:scaleX(0)}4%,89%{opacity:1;transform:scaleX(1)}}
 @keyframes fall{0%,96%,100%{opacity:0;transform:translateY(-26px)}3%,89%{opacity:1;transform:none}}
 @keyframes draw{0%,96%,100%{transform:scaleY(0)}16%,89%{transform:scaleY(1)}}
 @keyframes shine{0%,94%,100%{opacity:0}3%,23%,86%{opacity:1;filter:brightness(1)}18%{opacity:1;filter:brightness(1.8)}}
 @keyframes noise{0%,99%,100%{opacity:.8}9%,94%{opacity:0}}
 @keyframes lit{0%,95%,100%{opacity:0}1%,87%{opacity:1}}
}`
const rows=[]
for(const dark of [true,false]){
const theme=dark?'dark':'light'
const [bg,edge,fg,mut,...q]=(dark?'140A0B 2E1A1C FBF3EC A98F8B 24100F 5A0D12 9A1218 E1141A FF5A5E':'FBF3EC EAD3CC 1E0B0C 7A5E5A F1E2DD F7C6BF F08A80 E1141A 9A0B10').split(' ').map(x=>'#'+x)
const red=dark?q[4]:q[3], tile=dark?'#211215':'#F6E8E2'
const rect=(x,y,w,h,col,r=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${col}"/>`
const sq=(x,y,w,col,r)=>rect(x,y,w,w,col,r)
const t=(x,y,s,z=23,col=fg,a='start',max=1280)=>`<text x="${x}" y="${y}" font-size="${Math.min(z,max/(.61*String(s).length)).toFixed(1)}" fill="${col}" text-anchor="${a}">${esc(s)}</text>`
const anim=(body,d=0,k='pop')=>`<g class="${k}" style="--d:${Math.round(d*1000)}ms">${body}</g>`
const title=(a,b='',w=1280,stats=false)=>sq(36,33,15,red)+t(65,50,a,27)+t(83+a.length*16,49,b,20,mut)+(stats&&sample?t(w-32,48,'Sample data',19,red,'end'):'')
const logo=(name,x,y,size,mono=false)=>{
 const slug=name.toLowerCase().replace(/[^a-z0-9]/g,'')
 const ic=icons['si'+({nextjs:'Nextdotjs',nodejs:'Nodedotjs',email:'Maildotru',portfolio:'Vercel'}[slug]||slug[0].toUpperCase()+slug.slice(1))]
 const paths={resume:'M5 2H15L20 7V22H5Z M15 2V7H20 M8 11H17 M8 15H17 M8 19H14',java:'M4 10h13v4q0 6-6 6h-1q-6 0-6-6z M17 11h2q5 3-2 5 M8 7Q5 5 10 2 M13 7Q10 5 15 2 M3 23H20',aws:'M2 17Q12 24 22 16M17 16L22 15 21 20 M6 13a3 3 0 1 1 3-3v3 M12 7l2 6 2-5 2 5 2-6',linkedin:'M3 9h3v12H3z M3 3h3v3H3z M10 9h3v2q8-6 8 4v6h-3v-6q0-5-5 0v6h-3z',email:'M2 5h20v14H2z M2 5l10 8L22 5',portfolio:'M3 6h18v15H3z M8 6V3h8v3 M3 11h18 M10 11v2h4v-2'}
 const color=mono?red:({java:'#ea5944',aws:'#ed9320',nextjs:fg,langchain:fg,linux:'#edad1e',python:'#4d99cf',javascript:dark?'#f7df1e':'#c79300'}[slug]||(ic?'#'+ic.hex:fg))
 return `<g transform="translate(${x} ${y}) scale(${size/24})">`+(ic&&!paths[slug]?`<path fill="${color}" d="${ic.path}"/>`:`<path fill="none" stroke="${color}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" d="${paths[slug]||'M8 5L1 12 8 19 M16 5l7 7-7 7'}"/>`)+'</g>'
}
async function card(id,w,h,body,alt,url='',width=100){
 const chars=[...body.matchAll(/<text [^>]*>(.*?)<\/text>/g)].map(m=>m[1].replaceAll('&amp;','&').replaceAll('&gt;','>').replaceAll('&lt;','<')).join('')
 const bytes=await subset(font,[...new Set(chars)].sort().join(''),{targetFormat:'woff2'})
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><title>${esc(alt)}</title><style>@font-face{font-family:JB;src:url(data:font/woff2;base64,${bytes.toString('base64')}) format('woff2')}${css}</style><rect x="1" y="1" width="${w-2}" height="${h-2}" rx="23" fill="${bg}" stroke="${edge}" stroke-width="2"/>${body}</svg>`
 fs.writeFileSync(dir+id+'-'+theme+'.svg',svg)
 if(dark)rows.push({id,width,url,alt})
}
const shades=(dark?'4c1017 781018 a71620 d5222a ee4046 ff6e66 ffaaa0':'690d17 94111c c81924 e72d36 f65451 fc8277 f9aa9e').split(' ')
let body=seq(40,y=>seq(40,x=>{
 const l=pixels[40*y+x],blank=l>223||(p.maskCorners&&y<10&&(x+y<10||x-y*.82>26))
 const shade=l<22?0:l<57?1:l<100?2:l<140?3:l<170?4:l<196?5:6
 const cell=sq(31+x*9,31+y*9,8,blank?q[0]:'#'+shades[shade],1.55)
 return blank?cell:anim(cell,(x+y)*.014)
}))
const name=c.name.toUpperCase(),n=name.length*6-1,step=Math.min(30,790/n),left=835-n*step/2
if(!/^[A-Z]{1,8}$/.test(name))throw Error('Name needs 1 to 8 Latin letters')
body+=seq(11,y=>seq(n+2,i=>{
 const x=i-1,px=left+x*step,py=143+(y-5.5)*step
 const on=x>=0&&x<n&&x%6<5&&((glyphs[name[Math.floor(x/6)]][y-2]||0)&(16>>(x%6)))
 const dot=col=>sq(+px.toFixed(2),+py.toFixed(2),+(step-3).toFixed(2),col,3)
 const r=random(i+52*y)
 return dot(q[0])+(r>.59?'<g opacity="0" class="noise">'+dot(q[Math.ceil(r*10)%3+1])+'</g>':'')+(on?anim(dot(dark?'#ff353e':q[3]),.34+i/n*1.35,'shine'):'')
}))
body+=anim(t(436,318,c.role,30,fg,'start',808)+sq(437,354,13,red)+t(466,368,c.location,23,mut)+t(1237,368,c.fullName,23,red,'end'),.35)
await card('header',1280,420,body,c.fullName+' | '+c.role+' | '+c.location)
const bitmap=(pattern,x,y,step,delay=0,ink=red)=>pattern.split('/').map((row,j)=>seq(row.length,i=>{
 const ch=row[i]
 return ch==='.'?'':anim(sq(x+i*step,y+j*step,step-1,ch==='x'?ink:fg,1),delay+(i+j)*.04)
})).join('')
const awards=[
 '..xxxxx../xxXxxxXxx/x.xxxxx.x/xxxxxxxxx/.xxxxxxx./...xxx.../....x..../...xxx.../..XXXXX..',
 'xx.....xx/.xx...xx./..xx.xx../...xxx.../..xxxxx../.xxXXXxx./.xxX.Xxx./.xxXXXxx./..xxxxx..',
 '..xxxxx../.x.....x./x......Xx/x.....X.x/x.X..X..x/x..XX...x/.x.....x./..xxxxx../..xx.xx..',
 '....x..../..xxxxx../xxxxxxxxx/..xxxxx.x/....x...x/.x.....x./.xxxxxxx./..xxxxx..'
]
for(const [i,[name,url]] of c.quickLinks.entries()){
 const x=(300-48-name.length*15)/2
 await card('quick-'+(i+1),300,94,anim(logo(name,x,30,34,true)+t(x+49,56,name,25),i*.14,'flip'),name,url,23)
}
body=title('highlights','git tag --list')
c.highlights.forEach(([key,label,sub],i)=>{
 const x=185+303*i
 if(i)body+=rect(x-152,95,2,180,edge)
 body+=bitmap(awards[i],x-36,86,8,i*.19)
 body+=anim(t(x,201,key,31,fg,'middle')+t(x,241,label,23,red,'middle')+t(x,273,sub,20,mut,'middle',280),.35+i*.17)
})
await card('highlights',1280,310,body,c.highlights.flat().join(' | '))
body=title('about','git log --graph')
body+=anim(rect(53,99,4,54*(c.about.length-1),q[3]),0,'draw')
c.about.forEach(([msg,date],i)=>{
 const y=110+i*54,hash=createHash('sha1').update(msg).digest('hex').slice(0,7)
 body+=anim(sq(46,y-16,18,red)+(i?'':sq(50,y-12,10,bg,1))+t(91,y,hash,22,mut)+(i?'':t(205,y,'HEAD -> main',21,red))+t(i?205:382,y,msg,23,fg,'start',i?865:690)+t(1238,y,date,21,mut,'end'),i*.29)
})
await card('about',1280,110+54*c.about.length,body,c.about.map(a=>a[0]).join(' | '))
body=title('stack','ls ./tools')+t(1240,49,c.stack.length+' tools',21,mut,'end')
c.stack.forEach((s,i)=>{
 const x=36+i%8*152,y=78+Math.floor(i/8)*152
 body+=anim(sq(x,y,141,tile,15)+logo(s,x+43,y+25,54)+t(x+70,y+116,s,21,fg,'middle',128),i*.095,'flip')
})
await card('stack',1280,104+Math.ceil(c.stack.length/8)*152,body,c.stack.join(', '))
body=title('inside RAGWorks','from document to answer')+t(1242,49,'open repo >',21,red,'end')
c.pipeline.forEach(([no,label,sub],i)=>{
 const x=38+308*i
 body+=anim(rect(x,88,274,177,tile,14)+t(x+22,126,no,21,red)+t(x+22,187,label,30)+t(x+22,229,sub,21,mut),i*.28,'flip')
 const levels=[[5,5,5,3,4],[1,3,5,2,4],[5,4,3,2,1],[3,4,2,5,3]][i]
 body+=seq(5,j=>seq(levels[j],k=>anim(sq(x+200+j*11,146-k*10,8,j===0?red:q[3],1),i*.28+.18+.06*(j+k))))
 if(i<3)body+=seq(3,j=>anim(sq(x+279+j*9,174,6,red,1),i*.28+.4+j*.08))
})
body+=anim(t(39,319,'Why combine two searches?',23,red)+t(39,357,'BM25 finds exact terms. Vector search finds related ideas, even when the wording changes.',22,fg,'start',1195),1.2)
await card('pipeline',1280,398,body,'How RAGWorks finds sources | '+c.pipeline.flat().join(' '),c.projects[0][1])
await card('projects',1280,84,title('projects','git remote -v')+anim(t(1240,49,String(c.projects.length).padStart(2,'0')+' selected',21,mut,'end')),'Selected projects')
for(const [i,[name,url,desc,lang,...tags]] of c.projects.entries()){
 const lines=[]
 for(const word of desc.split(' ')){
   if(!lines.length||lines.at(-1).length+word.length>=40)lines.push(word)
   else lines[lines.length-1]+=' '+word
 }
 if(lines.length>3)throw Error('Shorten description for '+name)
 const icons=[
  'xxxxx../x...xx./x.x..x./x...xx./x.xxx../xxx..x./......x',
  '...x.../...x.../..x.x../xx..x.x/....xx./....x../.......',
  '...x.../..xxx../.xxxxx./...x.../...x.../x.....x/xxxxxxx',
  '...x.../..xxx../xxxxxxx/......./.x.x.x./.x.x.x./xxxxxxx',
  'xxxxxxx/x.....x/x.x.x.x/x.....x/xxxxxxx/..x..../.x.....',
  '.xxxxx./x.....x/..xxx../.x...x./...x.../......./...x...',
  '..xxx../.x...x./.x.x.x./.x...x./..x.x../...x.../.......',
  '.xxxxx./.x...x./.x.x.x./.x...x./.x.xxx./.x...x./.xxxxx.'
 ]
 body=bitmap(icons[i%8],33,27,7)+anim(t(102,63,name,31,fg,'start',412)+t(590,62,'/'+String(i+1).padStart(2,'0'),22,red,'end'))
 body+=seq(lines.length,j=>anim(t(34,117+j*32,lines[j],23,dark?'#d7bdbc':'#644a47','start',562),.25+j*.15))
 body+=rect(34,204,560,2,edge)+`<circle cx="43" cy="249" r="8" fill="${lang==='Python'?'#479fe1':'#eaba35'}"/>`+t(62,256,lang,20)
 let x=592
 tags.reverse().forEach((tag,j)=>{
  const w=tag.length*11.5+23;x-=w
  body+=anim(rect(x,230,w,38,tile,7)+t(x+w/2,256,tag,19,red,'middle'),.65+j*.12,'flip')
  x-=9
 })
 await card('repo-'+(i+1),630,292,body,name+' | '+desc,url,49)
}
const stats=['commits','prs','issues','stars','repos']
const max=Math.max(1,...stats.map(k=>data[k]))
body=title('stats','',630,true)
stats.forEach((key,i)=>{
 const x=82+116*i,num=data[key],height=Math.ceil(11*Math.log1p(num)/Math.log1p(max))
 body+=seq(11,j=>seq(4,k=>{
   const block=color=>sq(x-34+k*18,305-j*18,15,color,2)
   return block(q[0])+(j<height?anim(block(q[2+Math.floor(3*j/height)]),.04*k+.11*j+i*.095,'fall'):'')
 }))
 body+=anim(t(x,303-18*height,num.toLocaleString('en-US'),26,fg,'middle',108),.25+i*.1)+t(x,355,['Commits','PRs','Issues','Stars','Repos'][i],20,mut,'middle')
})
body+=t(34,403,'12 mo. activity  /  '+data.followers+' followers',20,mut,'start',560)
const note=sample?'Sample data. ':''
await card('stats',630,434,body,note+stats.map(k=>k+' '+data[k]).join(', ')+', followers '+data.followers,'',49)
let langs=data.languages.filter(l=>l[1]>0).map(x=>x.slice())
if(langs.length>6)langs=[...langs.slice(0,5),['Other',langs.slice(5).reduce((a,l)=>a+l[1],0),'#ad9792']]
const sum=langs.reduce((a,l)=>a+l[1],0)
let total=0
const counts=langs.map(l=>{const prev=total;total+=l[1];return Math.round(100*total/sum)-Math.round(100*prev/sum)})
const colors=langs.flatMap((l,i)=>Array(counts[i]).fill(l[2]))
body=title('languages','',630,true)
body+=seq(100,i=>anim(sq(34+i%10*28,92+Math.floor(i/10)*28,24,colors[i]||q[0],4),i*.018))
langs.forEach(([name,,color],i)=>{
 const y=118+i*45
 body+=anim(sq(340,y-15,15,color)+t(368,y,name,21,fg,'start',151)+t(597,y,counts[i]?counts[i]+'%':'<1%',21,mut,'end'),i*.17)
})
body+=t(34,403,sum?'1 square = 1% of code by size':'No language data yet',20,mut)
await card('languages',630,434,body,note+langs.map((l,i)=>l[0]+' '+counts[i]+'%').join(', ')||'No language data','',49)
const days=data.days
let run=0,best=0,end=-1,count=0
days.forEach(([,n],i)=>{count+=n;run=n?run+1:0;if(run>best){best=run;end=i}})
const date=i=>new Date(days[i][0]+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})
const range=(n,i)=>n?date(i-n+1)+(n>1?' - '+date(i):''):'No active days'
const offset=new Date(days[0][0]).getUTCDay()
body=title('streak','git contributions',1280,true)
const pitch=Math.min(16,Math.floor(862/Math.ceil((days.length+offset)/7)))
let last=-80
days.forEach(([day,n],i)=>{
 const col=Math.floor((i+offset)/7),x=42+col*pitch,y=133+(i+offset)%7*pitch
 if(day.endsWith('-01')&&x-last>52&&x<855){body+=t(x,111,date(i).split(' ')[0],18,mut);last=x}
 const cell=color=>sq(x,y,pitch-3,color,2)
 body+=anim(cell(q[n===0?0:n<3?1:n<6?2:n<10?3:4]),col*.022+(i+offset)%7*.026)
 if(i>end-best&&i<=end)body+=anim(cell(red)+sq(x+4,y+4,pitch-11,bg,1),1.27+(i-end+best)/best*1.14,'lit')
})
body+=t(42,295,days[0][0]+'  /  '+days.at(-1)[0],20,mut)+sq(499,280,15,red)+sq(504,285,5,bg,1)+t(525,295,'longest',19,mut)+seq(5,i=>sq(732+i*26,279,19,q[i]))
body+=rect(926,82,2,218,edge)
;[[count,'contributions','past year'],[run,'current',range(run,days.length-1)],[best,'longest',range(best,end)]].forEach(([v,label,sub],i)=>{
 const y=108+78*i
 body+=anim(t(961,y,v,30,i===2?red:fg,'start',90)+t(1065,y,label,22,fg,'start',185)+t(961,y+29,sub,19,mut),.4*i)
})
await card('streak',1280,334,body,note+count+' contributions, current streak '+run+' days, longest streak '+best+' days, '+range(best,end))
const [study,field,...notes]=c.research
body=title('research',study)+t(40,112,field,32)
notes.forEach((s,i)=>body+=anim(t(40,[166,201,258,293,356][i],s,i===4?21:24,i===4?red:i<2?fg:mut,'start',804),.22*i))
const nodes=[[902,110],[910,255],[1010,69],[1010,191],[1010,319],[1120,122],[1120,260],[1215,185]]
for(const [a,b] of [[0,2],[0,3],[1,3],[1,4],[2,5],[3,5],[3,6],[4,6],[5,7],[6,7]]){
 const [x,y]=nodes[a],[u,v]=nodes[b]
 body+=seq(10,i=>anim(sq(Math.round(x+(u-x)*i/10)-3,Math.round(y+(v-y)*i/10)-3,6,i===6?red:q[2],1),.16*a+.045*i))
}
nodes.forEach(([x,y],i)=>body+=anim(sq(x-17,y-17,34,tile,5)+sq(x-10,y-10,20,i===7?fg:red,3),.2*i,'flip'))
await card('research',1280,405,body,c.research.join(' '))
body=title('connect','Bengaluru, India')+anim(t(40,110,'Have an internship opening or an idea for a developer tool?',27,fg,'start',1170)+t(40,156,c.links[3][1].replace('mailto:',''),24,red),.3)
await card('contact',1280,194,body,'Contact '+c.fullName+' about internships or developer tools',c.links[3][1])
for(const [i,[name,url]] of c.links.entries()){
 const x=(300-48-name.length*15)/2
 await card('link-'+(i+1),300,94,anim(logo(name,x,30,34,true)+t(x+49,56,name,25),i*.17,'flip'),name,url,23)
}
body=t(37,60,'$',26,red)+t(71,60,'git push origin main',25)+anim(t(1240,60,'Everything up-to-date',23,red,'end'),1.9)
body+=seq(67,i=>sq(38+18*i,90,14,q[0],2)+anim(sq(38+i*18,90,14,i%11===0?q[3]:red,2),i*.026))
await card('footer',1280,142,body,'git push origin main | Everything up-to-date')
}
let md='',used=0
for(const {id,width,url,alt} of rows){
 const img=`<picture><source media="(prefers-color-scheme: dark)" srcset="${dir}${id}-dark.svg"><img width="${width}%" alt="${esc(alt)}" src="${dir}${id}-light.svg"></picture>`
 if(!used)md+='<p align="center">\n'
 md+=(url?`<a href="${esc(url)}">${img}</a>`:img)+'\n'
 used+=width
 if(used>=92){md+='</p>\n\n';used=0}
}
fs.writeFileSync('README.md',md)
console.log('Rendered '+rows.length*2+' SVGs. '+(sample?'Sample data.':'GitHub data.'))
