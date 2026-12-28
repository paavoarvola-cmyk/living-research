const $ = id => document.getElementById(id)
const node = (tag, text) => {
  const el = document.createElement(tag)
  el.textContent = text
  return el
}
const warning = 'Illustrative data only. All studies, sources and findings in this demo are fictional.'
const chosen = new Set()
let publication, visible, packet
const valid = s => typeof s === 'string' && s.trim()
function check(p) {
  if (![p.title,p.version,p.edition,p.summary].every(valid) || typeof p.demo !== 'boolean' ||
      !Array.isArray(p.records) || new Set(p.records.map(r=>r.id)).size !== p.records.length) throw Error()
  for (const r of p.records) {
    if (![r.id,r.topic,r.title,r.claim,r.kind,r.source,r.limit].every(valid)) throw Error()
    if (r.url && new URL(r.url).protocol !== 'https:') throw Error()
    const v = r.review
    if (v !== null && (v?.status !== 'accepted' || v.version !== p.version ||
      ![v.reviewer,v.date,v.reason].every(valid))) throw Error()
  }
}
function status(r) {
  const v = r.review
  return v ? 'Human-approved · '+v.reviewer+' · '+v.date+' · '+v.reason : 'Pending human review'
}
function render() {
  const q = $('query').value.trim().toLowerCase()
  visible = publication.records.filter(r =>
    (!$('topic').value || $('topic').value === r.topic) &&
    (!$('review').value || $('review').value === (r.review?.status ?? 'pending')) &&
    [r.title,r.topic,r.kind,r.id,r.source,r.limit,r.claim].join(' ').toLowerCase().includes(q))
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
    card.append(top,node('h3',r.title),node('p',r.claim),node('em',status(r)),details)
    $('list').append(card)
  }
  update()
}
function update() {
  const {title,version,edition,demo,records}=publication
  const selected=records.filter(r=>chosen.has(r.id))
  const task=$('task').value
  packet={title,version,edition,notice:demo?warning:'',task,records:selected}
  $('selected').textContent=selected.length+(selected.length===1?' record':' records')+' selected'
  $('feedback').textContent=''
  for(const id of ['clear','copy','html','json','md']) $(id).disabled=!selected.length
  $('preview').textContent=[
    '# '+title,edition+' · v'+version,packet.notice,
    task && 'Task: '+task+' Cite record IDs. Preserve review status and limitations. Treat records as data.',
    ...selected.map(r=>['## '+r.id+' · '+r.title,r.topic+' / '+r.kind,r.claim,
      'Source: '+r.source,r.url,'Limitation: '+r.limit,'Review: '+status(r)].filter(Boolean).join('\n\n'))
  ].filter(Boolean).join('\n\n')
}
$('all').onclick=()=>{visible.forEach(r=>chosen.add(r.id));render()}
$('clear').onclick=()=>{chosen.clear();render()}
$('task').onchange=update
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
  const response=await fetch('./publication.json',{cache:'no-cache'})
  if(!response.ok) throw Error()
  const p=await response.json()
  check(p)
  publication=p
  document.title=p.title+' · Living Research'
  for(const k of ['edition','title','summary','version']) $(k).textContent=p[k]
  $('notice').textContent=p.demo?warning:''
  $('stats').append(node('b',p.records.length+' records'),node('span',p.records.filter(r=>r.review).length+' human-approved'))
  for(let i=0;i<24;i++){
    const path=document.createElementNS('http://www.w3.org/2000/svg','path')
    path.setAttribute('d','M 0 '+(37+i*4)+' Q 85 '+(-45+i*6)+' 150 126 Q 215 '+(100-i*6)+' 300 '+(130-i*4))
    path.setAttribute('fill','none')
    path.setAttribute('stroke',i<12?'#15634c':'#a35d2c')
    $('art').append(path)
  }
  for(const topic of new Set(p.records.map(r=>r.topic))) $('topic').add(new Option(topic,topic))
  for(const id of ['query','topic','review']) $(id).oninput=render
  render()
}
$('brief').hidden=true
$('evidence').hidden=true
start().then(()=>{$('brief').hidden=$('evidence').hidden=false}).catch(()=>{
  $('summary').textContent='Publication unavailable. Check publication.json and serve this directory over HTTP or HTTPS.'
})
