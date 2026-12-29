import fs from 'node:fs'
import config from './config.json' with {type:'json'}
const token=process.env.GITHUB_TOKEN
if(!token){console.log('No GITHUB_TOKEN. Keeping cached numbers or labeled sample data.'); process.exit(0)}
async function query(fields,after=null){
  const res=await fetch('https://api.github.com/graphql',{
    method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
    body:JSON.stringify({query:'query($login:String!,$after:String){user(login:$login){'+fields+'}}',variables:{login:config.username,after}})
  })
  if(!res.ok)throw Error('GitHub HTTP '+res.status)
  const {data,errors}=await res.json()
  if(errors||!data?.user)throw Error(JSON.stringify(errors||'No user'))
  return data.user
}
const fields=`followers{totalCount}
contributionsCollection{
  totalCommitContributions totalPullRequestContributions totalIssueContributions
  contributionCalendar{weeks{contributionDays{date contributionCount}}}
}
repositories(first:30,after:$after,privacy:PUBLIC,ownerAffiliations:[OWNER],orderBy:{field:NAME,direction:ASC}){
  pageInfo{hasNextPage endCursor} totalCount
  nodes{name stargazerCount isFork languages(first:50,orderBy:{field:SIZE,direction:DESC}){
    totalSize edges{size node{name color}}
  }}
}`
let cursor=null,out,stars=0,bytes=0
const langs=new Map()
do{
  const u=await query(fields,cursor), c=u.contributionsCollection, r=u.repositories
  out??={username:config.username,followers:u.followers.totalCount,commits:c.totalCommitContributions,
    prs:c.totalPullRequestContributions,issues:c.totalIssueContributions,repos:r.totalCount,
    days:c.contributionCalendar.weeks.flatMap(w=>w.contributionDays.map(d=>[d.date,d.contributionCount]))}
  for(const repo of r.nodes){
    stars+=repo.stargazerCount
    if(repo.isFork)continue
    bytes+=repo.languages.totalSize
    for(const {size,node} of repo.languages.edges){
      const v=langs.get(node.name)||[node.name,0,node.color||'#908685']
      v[1]+=size;langs.set(node.name,v)
    }
  }
  cursor=r.pageInfo.hasNextPage?r.pageInfo.endCursor:null
}while(cursor)
const languages=[...langs.values()].sort((a,b)=>b[1]-a[1])
const rest=bytes-languages.reduce((a,v)=>a+v[1],0)
if(rest>0)languages.push(['Other',rest,'#908685'])
if(!out.days.length)throw Error('No calendar returned')
fs.mkdirSync('profile/data',{recursive:true})
fs.writeFileSync('profile/data/github.json',JSON.stringify({...out,stars,languages}))
