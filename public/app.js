import {build,historyLine,status} from './brief.js'
const $ = id => document.getElementById(id)
const node = (tag, text) => {
  const el = document.createElement(tag)
  el.textContent = text
  return el
}
const chosen = new Set()
let publication, visible, packet
const valid = s => typeof s === 'string' && s.trim()
function check(p) {
  if (![p.title,p.version,p.edition,p.summary].every(valid) || typeof p.demo !== 'boolean' ||
      !Array.isArray(p.records) || new Set(p.records.map(r=>r.id)).size !== p.records.length) throw Error()
  for (const r of p.records) {
    if (![r.id,r.topic,r.title,r.claim,r.kind,r.source,r.limit].every(valid)) throw Error()
    if (r.url && new URL(r.url).protocol !== 'https:') throw Error()
    if (!Array.isArray(r.history) || !r.history.every(h=>[h.actor,h.date,h.event,h.note].every(valid))) throw Error()
    for(const a of r.related??[]) if(!valid(a.label)||new URL(a.url).protocol!=='https:') throw Error()
    const v = r.review
    if (v !== null && (v?.status !== 'accepted' || v.version !== p.version ||
      ![v.reviewer,v.date,v.reason].every(valid))) throw Error()
  }
}
function render() {
  const q = $('query').value.trim().toLowerCase()
  visible = publication.records.filter(r =>
    (!$('topic').value || $('topic').value === r.topic) &&
    (!$('review').value || $('review').value === (r.review?.status ?? 'pending')) &&
    [r.title,r.topic,r.kind,r.id,r.source,r.limit,r.claim,r.attribution,r.stage,...(r.signals??[])].join(' ').toLowerCase().includes(q))
  $('count').textContent = visible.length+' of '+publication.records.length+' records'
  $('all').disabled = !visible.length
  $('list').replaceChildren()
  if (!visible.length) $('list').append(node('p','No matches. Try another search or review filter.'))
  for (const r of visible) {
    const card = node('article',''), top = node('div',''), label = node('label','')
    top.className='bar'
    const box = node('input','')
    box.type='checkbox'
    box.checked=chosen.has(r.id)
    box.onchange=()=>{
      if (box.checked) chosen.add(r.id)
      else chosen.delete(r.id)
      update()
    }
    label.append(box,' Include '+r.id)
    top.append(node('small',r.topic+' / '+r.kind),label)
    const details = node('details','')
    details.append(node('summary','Source and limitations'),node('p',r.source),node('p',r.limit))
    if (r.url) {
      const link=node('a','Open source ↗')
      link.href=r.url
      details.append(link)
    }
    if (r.attribution) details.append(node('p',r.attribution))
    for (const a of r.related??[]) {
      const link=node('a',a.label+' ↗')
      link.href=a.url
      details.append(link)
    }
    const log=node('details','')
    log.append(node('summary','Review history'),node('p',status(r)))
    for (const h of r.history) log.append(node('p',historyLine(h)))
    if(!r.history.length&&!r.review) log.append(node('p','No assessments recorded.'))
    const badge=node('em',r.review?'Human-approved':'Pending human review')
    if(r.review) badge.className='approved'
    card.append(top,node('h3',r.title),node('p',r.claim),badge,details,log)
    $('list').append(card)
  }
  update()
}
function update() {
  const settings=Object.fromEntries(['kind','length','audience','task','review'].map(k=>[k,$(k).value]))
  const result=build(publication,chosen,settings)
  packet=result.packet
  const n=packet.records.length
  $('sample').textContent=chosen.size?'Preview selection ↗':'Preview a sample brief ↗'
  $('selected').textContent=n+(n===1?' record':' records')+' in brief'
  $('feedback').textContent=chosen.size>n?(chosen.size-n)+' excluded by filters.':''
  $('clear').disabled=!chosen.size
  for(const id of ['copy','html','json','md']) $(id).disabled=!n
  $('preview').textContent=n?result.md:'No records match the selection and filters.'
}
$('all').onclick=()=>{visible.forEach(r=>chosen.add(r.id));render()}
$('clear').onclick=()=>{chosen.clear();render()}
for(const id of ['kind','length','audience','task','review']) $(id).onchange=update
$('copy').onclick=async()=>{
  try {
    await navigator.clipboard.writeText($('preview').textContent)
    $('feedback').textContent='Brief copied.'
  } catch {
    $('preview').parentElement.open=true
    window.getSelection().selectAllChildren($('preview'))
    $('feedback').textContent='Text selected. Use your device’s Copy command.'
  }
}
for(const type of ['json','html','md']) $(type).onclick=()=>{
  const text=type==='json'?JSON.stringify(packet,null,2):type==='html'?
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Research brief</title><pre style="max-width:70ch;margin:5% auto;white-space:pre-wrap;overflow-wrap:anywhere;font:18px/1.6 Georgia">'+$('preview').innerHTML+'</pre></html>':$('preview').textContent
  const link=node('a','')
  link.download='brief.'+type
  link.href=URL.createObjectURL(new Blob([text],{type:({md:'text/markdown',html:'text/html',json:'application/json'})[type]}))
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),10000)
}
async function start(){
  const catalog=await (await fetch('./projects.json',{cache:'no-cache'})).json()
  const project=catalog.find(x=>x.id===new URLSearchParams(location.search).get('project'))??catalog[0]
  for(const item of catalog) $('project').add(new Option(item.name,item.id))
  $('project').value=project.id
  $('project').onchange=()=>location.assign('?project='+encodeURIComponent($('project').value))
  if(!/^[a-z0-9-]+[.]json$/.test(project.file)) throw Error()
  const response=await fetch('./'+project.file,{cache:'no-cache'})
  if(!response.ok) throw Error()
  const p=await response.json()
  check(p)
  publication=p
  document.title=p.title+' · Living Research'
  for(const k of ['edition','title','summary','version']) $(k).textContent=p[k]
  if(p.headline) $("title").textContent=p.headline
  $('notice').textContent=build(p,chosen,{audience:'Researcher'}).packet.notice
  if(!p.demo) $('notice').className='research'
  if(p.feature){
    const area=$('feature'), flow=node('div','')
    area.append(node('small',p.feature.heading),flow,node('p',p.feature.note))
    for(const step of p.feature.steps){
      const item=node(step.url?'a':'span',step.label)
      if(step.url && new URL(step.url).protocol==='https:') item.href=step.url
      item.append(node('span',step.caption))
      for(const paper of step.papers??[]){
        const link=node('a',paper.label+' ↗')
        if(new URL(paper.url).protocol==='https:') link.href=paper.url
        item.append(link)
      }
      flow.append(item)
    }
    area.hidden=false
  }
  for(const k of new Set(p.records.map(r=>r.kind))) $('kind').add(new Option(k,k))
  $('stats').append(node('b',p.records.length+' records'),node('span',p.records.filter(r=>r.review).length+' human-approved'))
  const featured=p.records.find(r=>r.id===p.spotlight?.id)
  if(featured){
    const box=$('spotlight'), highlight=p.spotlight
    $('art').style.display='none'
    box.hidden=false
    const link=node('a','')
    link.textContent=featured.topic+' study ↗'
    link.href=featured.url
    box.append(node('small',highlight.label),node('strong',highlight.value),
      node('h3',highlight.caption),node('p',highlight.note),link,
      node('span',featured.review?'Human-approved':'Pending human review'))
  }
  for(let i=0;i<24;i++){
    const path=document.createElementNS('http://www.w3.org/2000/svg','path')
    path.setAttribute('d','M 0 '+(37+i*4)+' Q 85 '+(-45+i*6)+' 150 126 Q 215 '+(100-i*6)+' 300 '+(130-i*4))
    path.setAttribute('fill','none')
    path.setAttribute('stroke',i<12?'#15634c':'#a35d2c')
    $('art').append(path)
  }
  for(const topic of new Set(p.records.map(r=>r.topic))) $('topic').add(new Option(topic,topic))
  for(const id of ['query','topic','review']) $(id).oninput=render
  if(p.records.length){
    $('sample').hidden=false
    $('sample').onclick=()=>{
      if(!chosen.size){
        const group=(featured??p.records[0]).topic
        for(const r of visible) if(r.topic===group) chosen.add(r.id)
        if(!chosen.size && visible.length) chosen.add(visible[0].id)
      }
      render()
      $('preview').parentElement.open=true
      $('brief').scrollIntoView()
      $('preview').parentElement.querySelector('summary').focus({preventScroll:true})
    }
  }
  render()
}
$('brief').hidden=true
$('evidence').hidden=true
start().then(()=>{$('brief').hidden=$('evidence').hidden=false}).catch(()=>{
  $('summary').textContent='Publication unavailable. Check the project files and serve this directory over HTTP or HTTPS.'
})
