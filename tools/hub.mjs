import fs from 'node:fs'

const updates=JSON.parse(fs.readFileSync('data/updates.json','utf8'))
const escape=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const sites=[
 ['timeline','osint-timeline','OSINT Timeline','Search weekly collections of tools, datasets and investigations.','Поиск инструментов, данных и расследований по еженедельным выпускам.','M3 12h26M7 7v10m9-14v18m9-14v10'],
 ['oumuamua','ouamuamua','ʻOumuamua','Compare observations and test models of interstellar objects.','Наблюдения и проверка гипотез о межзвёздных объектах.','M2 21Q13 5 30 3M6 21Q14 10 30 8M21 15a3 3 0 1 0 .1 0'],
 ['ufo','dow-ufo-archive','UFO / UAP Archive','Browse declassified files and trace each record to its source.','Рассекреченные документы с переходом к первоисточникам.','M3 6h26v15H3zM7 2h18M12 11h8'],
 ['browsers','browsers-antidetect','Browser Catalog','Compare browsers, privacy features and automation tools.','Сравнение браузеров, средств приватности и автоматизации.','M2 3h28v18H2zM2 9h28M6 6h1m3 0h1M8 14l3 2-3 2m7 0h6'],
 ['ats','awesome-ats','Awesome ATS','Find hiring platforms and job boards by market and access.','Каталог платформ найма и вакансий по странам и типу доступа.','M3 4h5v4H3zM3 16h5v4H3zM13 6h16M13 18h12'],
 ['pencils','PencilTests','PencilTests','How would you test a pencil? An illustrated QA interview story.','Как протестировать карандаш? История одного задания на собеседовании QA.','M3 21l6-1L29 5l-4-4L5 16zM21 4l5 5M5 16l4 4'],
 ['fbclid','fbclid-decoder','FBCLID Decoder','Inspect Facebook click identifiers locally in your browser.','Локальный разбор идентификаторов переходов Facebook в браузере.','M9 5 2 12l7 7M23 5l7 7-7 7M19 2l-6 20']
]

export function hub(ru=false){
 const t=(en,local)=>ru?local:en
 const cards=sites.map(([host,repo,name,en,local,path],i)=>`
  <article class="hub-card">
   <svg width="32" height="24" viewBox="0 0 32 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="${path}"/></svg>
   <h3><a href="https://${host}.osintech.dev/${ru&&host==='pencils'?'ru.html':''}">${name} ↗</a></h3>
   <p>${t(en,local)}</p>
   <a class="source" aria-label="GitHub · ${name}" href="https://github.com/bormaxi8080/${repo}">GitHub ↗</a>
  </article>`).join('')
 const streams=[
   ['timeline','Timeline','https://timeline.osintech.dev/archive/'],
   ['posts','Substack','https://osintech.substack.com/'],
   ['releases',t('Releases','Релизы'),'https://github.com/bormaxi8080?tab=repositories']
 ].map(([key,label,url])=>`<section><h3><a href="${url}">${label} ↗</a></h3>
   ${updates[key].map(item=>`<a class="update" href="${escape(item.url)}"><time>${escape(item.date)}</time>${escape(item.title.replace(/^OSINTech Timeline /,''))}</a>`).join('')}
 </section>`).join('')
 return `<div id="hub">
  <div class="os-line"><h2>${t('Live projects','Проекты онлайн')}</h2><a class="os-go" href="${ru?'./':''}#projects">${t('Full portfolio','Всё портфолио')} →</a></div>
  <div class="hub-grid">${cards}</div>
  <div class="os-line"><h2>${t('Publications & updates','Публикации и обновления')}</h2><a class="os-go" href="https://timeline.osintech.dev/rss.xml">RSS ↗</a></div>
  <div class="hub-grid streams">${streams}</div>
 </div>`
}
