import fs from 'node:fs'
import assert from 'node:assert/strict'
const read = name => JSON.parse(fs.readFileSync('data/'+name+'.json','utf8'))
export const profile = read('profile'), projects = read('projects')
const baseline = read('baseline'), links = read('history-links')
export const repo='https://github.com/bormaxi8080/bormaxi8080'
export const site='https://bormaxi8080.github.io/bormaxi8080/'
export const pdf='Maxim-Marshak-Portfolio.pdf'
const archive=fs.readFileSync('CHANGELOG.md','utf8')
const slug = text => text.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu,'').replaceAll(' ','-')
export const events=archive.split(/^### /m).slice(1).map(chunk=>{
  const [title, ...rest]=chunk.split('\n')
  const body=rest.join('\n').split(/^## /m)[0]
  const [date,...name]=title.split(' — ')
  const year=Number(date.match(/\d{4}/)?.[0])
  const part=date.match(/^(?:(\d+) )?([A-Za-z]{3})/)
  const month=part?1+'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ').indexOf(part[2]):0
  const photos=[...body.matchAll(/(?:\]\(|src=")img\/([^")]+)/g)].map(m=>m[1])
  const note=body.replace(/<a [^\n]+|!\[.*?\]\(.*?\)|^---/gm,'').replace(/\[(.*?)\]\(.*?\)/g,'$1').replaceAll('**','').trim()
  return {date,title,name:name.join(' — '),year,photos,note,project:links[title]||null,
    rank:year*10000+month*100+Number(part?.[1]||0),url:repo+'/blob/main/CHANGELOG.md#'+slug(title)}
}).sort((a,b)=>b.rank-a.rank)
export const periods=[[2000,2015],[2016,2021],[2022,2022],[2023,2025],[2026,Math.max(2026,...events.map(e=>e.year))]]
  .map(([start,end])=>({start,end,label:start===end?String(start):start+'–'+String(end).slice(-2)}))
export const images = new Set([...projects,...events].flatMap(x=>x.photos))
export function validate(){
  const ids=new Set(projects.map(x=>x.id))
  assert.equal(ids.size,projects.length)
  assert.equal(new Set(events.map(e=>e.url)).size,events.length)
  for(const {id,cover,skills,category,related,links,question,photos} of projects){
    assert.match(id,/^[a-z0-9-]+$/)
    assert.match(cover,/^[a-z0-9-]+$/)
    assert(fs.existsSync('assets/portfolio/'+cover+'.png'),cover)
    assert(skills.length && skills.every(x=>profile.skills.includes(x)) && profile.types.includes(category),id)
    assert(related.every(x=>ids.has(x)&&x!==id)&&question&&Array.isArray(photos),id)
    for(const [,url] of links) assert(['https:','mailto:'].includes(new URL(url).protocol),url)
  }
  for(const e of events)assert(e.name && e.year>=2000 && (!e.project||ids.has(e.project)),e.title)
  for(const key of [...Object.keys(links),...baseline.titles])assert(events.some(e=>e.title===key),key)
  for(const path of images)assert(/^[\w.-]+\.(jpg|jpeg|png|gif|webp)$/i.test(path)&&fs.existsSync('img/'+path),path)
  for(const path of baseline.art)assert(images.has(path.slice(4)),path)
  for(const item of baseline.work)assert(ids.has(item)||profile.more.some(m=>m.url===item),item)
  for(const address of baseline.contacts)assert([profile.email,profile.support,...Object.values(profile.contacts)].includes(address),address)
  assert(!JSON.stringify([projects,profile,events]).includes('github.com/bormaxi8080/osint-repos-list'))
  console.log(projects.length,'cases,',events.length,'entries,',images.size,'unique illustrations,',baseline.contacts.length,'contact/support destinations verified')
}
