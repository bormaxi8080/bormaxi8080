import fs from 'node:fs'
import {hub} from './hub.mjs'
import assert from 'node:assert/strict'
import {projects, site} from './model.mjs'
const copy=JSON.parse(fs.readFileSync('data/projects.ru.json','utf8'))
assert.deepEqual(Object.keys(copy).sort(),projects.map(p=>p.id).sort())
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const cards=projects.map(p=>{
  const image='assets/portfolio-ru/'+p.cover+'.png'
  assert(fs.existsSync(image))
  return `<a class="row" href="./#project/${p.id}"><img alt="" loading="lazy" src="${image}"><div><strong>${escape(p.name)}</strong><span class="os-fine">${escape(copy[p.id])}</span></div><small class="os-access">EN ↗</small></a>`
})
fs.writeFileSync('_site/ru.html',`<!doctype html><html lang="ru"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta property="og:image" content="${site}assets/cover.png">
<title>Максим Маршак · Проекты OSINTech</title>
<meta name="description" content="Проекты Максима Маршака, исследования OSINT, публикации и инструменты анализа данных.">
<link rel="canonical" href="https://osintech.dev/ru.html">
<link rel="alternate" hreflang="en" href="https://osintech.dev/">
<link rel="alternate" hreflang="ru" href="https://osintech.dev/ru.html">
<meta property="og:site_name" content="OSINTech">
<meta property="og:title" content="Максим Маршак · Проекты OSINTech">
<meta property="og:type" content="website">
<meta property="og:url" content="https://osintech.dev/ru.html">
<meta property="og:description" content="Проекты Максима Маршака, исследования OSINT, публикации и инструменты анализа данных.">
<meta name="twitter:card" content="summary">
<script type="application/ld+json">{"@context": "https://schema.org", "@type": "CollectionPage", "name": "OSINTech", "url": "https://osintech.dev/ru.html", "inLanguage": "ru", "description": "Проекты Максима Маршака, исследования OSINT, публикации и инструменты анализа данных."}</script>
<script>
if (location.origin === 'https://osintech.dev') {
  const beacon = document.createElement('script');
  beacon.type = 'module';
  beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  beacon.dataset.cfBeacon = '{"token":"c270036584c448e7b79a396740996683"}';
  beacon.referrerPolicy = 'no-referrer';
  document.head.append(beacon);
}
</script><link rel="stylesheet" href="style.css">
<div class="os-network" role="navigation" aria-label="OSINTech">
  <a href="https://osintech.dev/" aria-current="true">OSINTech</a>
  <a href="https://timeline.osintech.dev/">Timeline</a>
  <a href="https://oumuamua.osintech.dev/">ʻOumuamua</a>
  <a href="https://ufo.osintech.dev/">UFO Archive</a>
  <a href="https://browsers.osintech.dev/">Browsers</a>
  <a href="https://ats.osintech.dev/">ATS</a>
  <a href="https://fbclid.osintech.dev/">FBCLID</a>
  <a href="https://pencils.osintech.dev/ru.html">PencilTests</a>
</div>
<div id="os-workbench" data-tone="Dark"><div class="inner">
<header class="os-head"><a class="os-brand" href="./">OSINTech / English</a><a href="./#history">Хронология (EN) ↗</a><a class="os-coffee" href="https://buymeacoffee.com/osintech" target="_blank" rel="noopener noreferrer"><img src="assets/buy-me-a-coffee.svg" width="200" height="48" alt="Buy Me a Coffee"></a></header>
<main class="os-main"><div class="os-over">Максим Маршак · Data & AI Engineer</div><h1>OSINTech</h1>
<p>Сбор и анализ данных, автоматизация и исследования по открытым источникам. Полные описания проектов доступны на английском.</p>
<p class="os-cta"><a class="os-go" href="Maxim-Marshak-Portfolio.pdf">Портфолио в PDF ↓</a> · <a href="./#about">Об авторе (EN) →</a></p>
${hub(true)}
<label class="os-query">Поиск по проектам<input type="search" id="query"></label>
<h2 id="count" aria-live="polite">Проекты · ${cards.length}</h2>
<div class="rows">${cards.join('')}</div></main></div></div>
<script>
document.querySelector('#query').oninput=e=>{
 let n=0
 for(const row of document.querySelectorAll('.row')){
  const match=row.textContent.toLowerCase().includes(e.target.value.trim().toLowerCase())
  row.style.display=match?'':'none'
  if(match)n++
 }
 document.querySelector('#count').textContent=n?'Проекты · '+n:'Проекты не найдены'
}
</script></html>`)
const readme='# Максим Маршак · OSINTech\n\n[![Buy Me a Coffee](assets/buy-me-a-coffee.svg)](https://buymeacoffee.com/osintech)\n\n[Портфолио]('+site+'ru.html) · [English](README.md)\n\nИсследования по открытым источникам, автоматизация браузеров и анализ данных. Подробные описания на английском.\n\n'+projects.map(p=>'### ['+p.name+']('+site+'#project/'+p.id+')\n\n'+copy[p.id]).join('\n\n')+'\n'
fs.writeFileSync('README.ru.md',readme)
