'use strict'
const {profile:p, projects, events, repo, periods}=window.portfolio
const $=id=>document.getElementById(id)
const escapeHTML=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const project=id=>projects.find(w=>w.id===id)
const link=(url,label,cls='os-go')=>`<a class="${cls}" href="${escapeHTML(url)}">${escapeHTML(label)}</a>`
const caseLink=w=>'#project/'+w.id
const cover=w=>'assets/portfolio/'+w.cover+'.png'
const group=(content,cls='os-flex')=>`<div class="${cls}">${content}</div>`
const title=s=>`<h2>${escapeHTML(s)}</h2>`
const para=s=>`<p>${escapeHTML(s)}</p>`
const lines=items=>items.map(x=>link(x[1],x[0]+' ↗')).join('')
const contacts=link("https://github.com/bormaxi8080","GitHub ↗")+lines(Object.entries(p.contacts))
const byType=p.types.map(t=>projects.filter(w=>w.category===t))
const types=['high','cyan','orange','violet']
const selected=projects.filter(w=>w.featured)
const section=(href,name,on)=>link(href,name,on?'active':'')
const input=`<label class="os-query"><input type="search" id="search" placeholder="Search titles, tools or dates" aria-label="Search this section"></label>`
let page, key, params
function palette(tone){
 $('os-workbench').dataset.tone=tone
 $('mark').src='assets/mark-on-'+tone.toLowerCase()+'.svg'
 $('theme').textContent=tone==='Dark'?'☼':'☾'
}
try{palette(localStorage.getItem('osintech-theme')==='Light'?'Light':'Dark')}catch{}
$('theme').onclick=()=>{
 const t=$('os-workbench').dataset.tone==='Dark'?'Light':'Dark'
 palette(t)
 try{localStorage.setItem('osintech-theme',t)}catch{}
}
const portfolioIntro=`<div class="os-over">${escapeHTML(p.role)} · OSINT</div><h1>${escapeHTML(p.name)}</h1><p class="os-lead">${escapeHTML(p.intro)}</p>`+
 group(link(p.contacts.LinkedIn,'Contact on LinkedIn ↗')+link('#about','Background →')+link('#support','Support'),'os-flex os-cta')
$('foot').innerHTML=`<div class="os-support" id="support"><div><strong>Support OSINTech</strong><span class="os-fine">Help keep the public archives and weekly digest up to date.</span></div><a class="os-coffee" href="${p.support}" target="_blank" rel="noopener noreferrer"><img src="assets/buy-me-a-coffee.svg" width="200" height="48" alt="Buy Me a Coffee"></a></div>`+group(link('#editorial-policy','Editorial policy')+contacts,'os-flex foot')
$('span').textContent=events.length+' entries · '+periods[0].start+'–'+periods.at(-1).end
$('os-number').textContent=projects.length
document.querySelector('[data-home]').onclick=()=>location.hash='projects'
let offset=0
byType.forEach((list,k)=>{
 const length=list.length/projects.length*100
 const c=document.createElementNS('http://www.w3.org/2000/svg','circle')
 for(const [name,value] of Object.entries({cx:85,cy:85,r:69,pathLength:100,stroke:'var(--'+types[k%4]+')','stroke-dasharray':(length-.8)+' '+(100-length+.8),'stroke-dashoffset':-offset-.4}))c.setAttribute(name,value)
 $('os-segments').append(c)
 offset+=length
 const button=document.createElement('button')
 button.style.setProperty('--sw','var(--'+types[k%4]+')')
 button.innerHTML=escapeHTML(p.types[k])+'<small>'+list.length+'</small>'
 button.onclick=()=>location.hash='projects?category='+k
 $('kinds').append(button)
})
periods.forEach(r=>{
 const b=document.createElement('button')
 b.textContent=r.label
 b.onclick=()=>location.hash='history?period='+r.start
 $('years').append(b)
})
const chipset=html=>group(html,'os-flex os-chips')
const row=(w,grid)=>`<a class="${grid?'tile':'row'}" href="${caseLink(w)}"><img src="${cover(w)}" loading="lazy" alt=""><div class="${grid?'pad':''}"><strong>${escapeHTML(w.name)}</strong><span class="os-fine">${escapeHTML(w.short)}</span></div><small class="os-access">${escapeHTML(w.status)} ↗</small></a>`
const related=w=>projects.filter(x=>x.related.includes(w.id)||w.related.includes(x.id))
const photos=(entries,label)=>group(entries.map(file=>`<button data-photo="${file}" aria-label="Enlarge ${escapeHTML(label)} · ${file}"><img loading="lazy" alt="${escapeHTML(label)} · ${file}" src="img/${file}"></button>`).join(''),'shots')
let gallery=[], pos=0
function show(i){
 pos=(i+gallery.length)%gallery.length
 const btn=gallery[pos]
 $('caption').textContent=(pos+1)+' / '+gallery.length
 $('original').href=$('photo').src='img/'+btn.dataset.photo
 $('photo').alt=btn.querySelector('img').alt
 $('prev').hidden=$('next').hidden=gallery.length===1
}
$('results').onclick=e=>{
 const b=e.target.closest('[data-photo]')
 if(!b)return
 gallery=[...$('results').querySelectorAll('[data-photo]')]
 show(gallery.indexOf(b))
 $('viewer').showModal()
}
$('next').onclick=()=>show(pos+1)
$('prev').onclick=()=>show(pos-1)
$('close').onclick=()=>$('viewer').close()
$('viewer').onkeydown=e=>{
 if(e.key==='ArrowRight')show(pos+1)
 if(e.key==='ArrowLeft')show(pos-1)
}
function query(target,values){
 const qs=new URLSearchParams(values).toString()
 return '#'+target+(qs?'?'+qs:'')
}
function change(delta){
 const current=Object.fromEntries(params)
 for(const [k,v] of Object.entries(delta))if(v)current[k]=v;else delete current[k]
 return query(page,current)
}
function about(){
 const stack=p.stack.split('\n').slice(2).filter(x=>x.startsWith('|')).map(x=>x.split('|').slice(1,3).map(y=>y.trim()))
 return title('About '+p.name)+para(p.bio)+para('In 2015 I started a recruitment agency specializing in international hiring. In 2022 my work expanded into OSINT and investigative journalism. Since 2023 I’ve curated a weekly digest of tools, methods and investigations.')+
 group(contacts)+title('How I work')+para(p.workflow)+stack.map(([a,b])=>`<p><strong>${escapeHTML(a)}</strong> · ${escapeHTML(b)}</p>`).join('')+
 para(p.stack.split('\n').at(-1))+title('Research & publications')+p.research.split('\n\n').map(x=>x.startsWith('[')?group(lines([...x.matchAll(/\[(.*?)\]\((https.*?)\)/g)].map(m=>m.slice(1)))):para(x.replaceAll('**',''))).join('')+
 title('Professional principles')+p.principles.map(para).join('')+group(link('#editorial-policy','Read my editorial policy →')+link('#history','Explore my project history →'))
}
function detail(w){
 const records=events.filter(e=>e.project===w.id)
 return group(link('#projects','← Projects')+link('#connections/'+w.id,'Connections →'),'os-flex os-cta')+
 `<div class="case"><div><div class="os-over">${escapeHTML(w.role)} · ${w.year}</div><h1>${escapeHTML(w.name)}</h1><p>${escapeHTML(w.short)}</p><div class="os-mono">${escapeHTML(w.status)}</div></div><img alt="" src="${cover(w)}"></div>`+
 title(w.question)+(w.flow?group(w.flow.map(step=>"<span>"+escapeHTML(step)+"</span>").join("<b>→</b>"),"flow"):"")+para(w.note)+para(w.stack)+group(lines(w.links))+photos(w.photos,w.name)+
 (records.length?title('Project History')+group(records.map(e=>link('#history?case='+w.id,e.date+' · '+e.name)).join('')):'')+
 (related(w).length?title('Related work')+group(related(w).map(x=>link(caseLink(x),x.name+' →')).join('')):'')
}
function graph(w){
 // Group peers share a research format. Only explicitly linked cases are marked related.
 const peers=projects.filter(x=>x!==w&&x.category===w.category&&!related(w).includes(x))
 const node=(x,label)=>link('#connections/'+x.id,x.name,'node')+'<small class="os-fine">'+label+'</small>'
 return title('Project connections')+para('Choose a project to explore shared methods, related work and other cases in the same collection.')+
 chipset(projects.map(x=>section('#connections/'+x.id,x.name,w===x)).join(''))+
 `<div class="map"><div class="rootnode">${link(caseLink(w),w.name+' ↗','node')}</div><div>${[...related(w).map(x=>node(x,'Related work')),...peers.map(x=>node(x,'Same collection'))].map(h=>group(h,'linked')).join('')}</div></div>`+
 title(w.name)+para(w.short)+link(caseLink(w),'Read case study →')
}
function historyItem(e,view){
 const go=link(e.url,'Source entry ↗')+(e.project?link('#project/'+e.project,'View case →'):'')
 if(view==='gallery')return group(photos(e.photos,e.name)+group(title(e.name)+para(e.date)+group(go),'pad'),'tile')
 if(view==='index')return group(`<span class="os-date">${escapeHTML(e.date)}</span>`+link(e.url,e.name,'')+(e.project?link('#project/'+e.project,'Case →'):''),'os-hist')
 return `<details class="entry" ${params.has('case')?'open':''}><summary><span class="os-date">${escapeHTML(e.date)}</span><strong>${escapeHTML(e.name)}</strong></summary>${e.note?para(e.note):''}${photos(e.photos,e.name)}${group(go)}</details>`
}
function list(){
 const hist=page==='history', view=params.get('view')||(hist?'timeline':page==='home'?'grid':'list')
 const q=(params.get('q')||'').trim().toLowerCase()
 const match=x=>!q||x.join(' ').toLowerCase().includes(q)
 const period=periods.find(r=>String(r.start)===params.get('period'))
 let items
 if(hist){
  items=events.filter(e=>(!period||e.year>=period.start&&e.year<=period.end)&&(!params.has('case')||params.get('case')===e.project)&&(!params.has('year')||params.get('year')===String(e.year))&&match([e.name,e.date,e.note,project(e.project)?.name]))
 }else{
  items=(page==='home'&&!q?selected:projects).filter(w=>(!params.has('category')||w.category===p.types[params.get('category')])&&(!params.has('skill')||w.skills.includes(params.get('skill')))&&match([w.name,w.short,w.note,w.stack,w.status,...w.skills]))
 }
 $('count').textContent=items.length+(hist?' entries':' projects')
 const grid=view==='gallery'||view==='grid'
 const extra=p.more.filter(m=>match([m.name,m.summary]))
 const experiments=!hist&&page==='projects'&&!params.has('skill')&&!params.has('category')&&extra.length
 $('results').innerHTML=(items.length?group(items.map(x=>hist?historyItem(x,view):row(x,grid)).join(''),grid?'grid':''):'<p class="os-muted">No matching entries. '+link('#'+page,'Clear filters')+'</p>')+
 (page==='home'?group(link('#projects','All '+projects.length+' projects →','action'),'os-line'):'')+
 (experiments?group(title('Tools & experiments')+extra.map(m=>`<p>${link(m.url,m.name+' ↗')} · ${escapeHTML(m.summary)}</p>`).join(''),'story'):'')
}
function render(){
 if($('viewer').open)$('viewer').close()
 const [route,qs]=location.hash.slice(1).split('?')
 ;[page,key]=route.split('/')
 if(!['projects','project','history','about','connections','editorial-policy'].includes(page))page='home'
 params=new URLSearchParams(qs)
 const hist=page==='history', home=page==='home', item=project(key)
 document.title=(item?.name||({home:'Research & tools by '+p.name,history:'Project History',connections:'Connections','editorial-policy':'Editorial policy',about:'About '+p.name}[page]||'Projects'))+' · OSINTech'
 $('hero').hidden=!(home||page==='projects')
 $('hub').hidden=!home
 $('intro').innerHTML=home?
  '<div class="os-over">Independent research · Open source</div><h1>OSINTech</h1>'+
  '<p class="os-lead">Explore public records, compare research tools and follow the evidence behind investigations by Maxim Marshak.</p>'+
  group(link('#about','About Maxim →')+link(p.contacts.LinkedIn,'Contact ↗')+link(p.contacts.Substack,'Substack ↗'),'os-flex os-cta')
  :portfolioIntro
 $('years').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(hist&&params.get('period')===String(periods[i].start))))
 $('kinds').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(params.get('category')===String(i))))
 document.querySelectorAll('.os-tabs a').forEach(a=>a.classList.toggle('active',a.hash==='#'+(page==='project'||home?'projects':page)))
 $('controls').replaceChildren()
 if(page==='editorial-policy'){
  const source=link(repo+'/blob/main/EDITORIAL_POLICY.md','Markdown on GitHub ↗')
  const changes=link(repo+'/commits/main/EDITORIAL_POLICY.md','Revision history ↗')
  $('results').innerHTML='<article class="story policy">'+window.portfolio.policy+group(source+changes)+'</article>'
 }else if(page==='about'||page==='project'||page==='connections'){
  $('results').innerHTML=group(page==='about'?about():page==='connections'?graph(item||projects[0]):item?detail(item):link('#projects','Browse projects'),'story')
 }else{
  const view=params.get('view')||(hist?'timeline':page==='home'?'grid':'list')
  const filters=hist?section('#history','All years',!params.has('period')&&!params.has('case')&&!params.has('year'))+link(repo+'/blob/main/CHANGELOG.md','Original archive ↗')+link('#connections','Connections →'):
   section('#projects','All work',!home&&!params.has('skill')&&!params.has('category'))+p.skills.map(s=>section(query('projects',{skill:s,view}),s,params.get('skill')===s)).join('')
  const label=hist?'Project History'+(project(params.get('case'))?' · '+project(params.get('case')).name:''):home?'Selected work':p.types[params.get('category')]||'Projects'
  const views=hist?['timeline','gallery','index']:['list','grid']
  $('controls').innerHTML=group(title(label)+input,'os-line')+chipset(filters)+group('<span id="count" aria-live="polite" class="os-date"></span>'+chipset(views.map(v=>section(change({view:v}),v[0].toUpperCase()+v.slice(1),view===v)).join('')),'os-flex os-line')
  if($('search')){
   $('search').value=params.get('q')||''
   $('search').oninput=()=>{
    if($('search').value)params.set('q',$('search').value);else params.delete('q')
    history.replaceState(null,'',change({}));list()
   }
  }
  list()
 }
 $('main').dataset.route=location.hash
 if(route==='main')$('main').focus()
 else if(route==='support')$('foot').scrollIntoView()
 else window.scrollTo(0,0)
}
window.addEventListener('hashchange',render)
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&$('search')&&document.activeElement!==$('search')&&!$('viewer').open){e.preventDefault();$('search').focus()}
})
render()
