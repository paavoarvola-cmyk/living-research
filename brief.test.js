import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {build} from './public/brief.js'
const read=file=>JSON.parse(readFileSync('public/'+file,'utf8'))
const pilot=read('ndcg.json')
const all=new Set(pilot.records.map(r=>r.id))
const settings={audience:'Researcher',length:'Standard'}
test('Both projects retain sources and caveats across audiences and lengths',()=>{
  for(const project of read('projects.json')){
    const p=read(project.file)
    for(const audience of ['Researcher','General public','University management','AI assistant']){
      for(const length of ['Compact','Standard','Full evidence']){
        const {md,packet}=build(p,new Set(p.records.map(r=>r.id)),{audience,length})
        assert.equal(packet.records.length,p.records.length)
        for(const r of p.records){
          for(const text of [r.id,r.limit,r.source,r.claim,'Pending human review']) assert(md.includes(text))
        }
        assert.equal(md.includes('fictional'),p.demo)
      }
    }
  }
})
test('Review filter applies to existing selections',()=>{
  const opts={...settings,review:'accepted'}
  assert.equal(build(pilot,all,opts).packet.records.length,0)
  const copy=structuredClone(pilot)
  copy.records[0].review={status:'accepted',reviewer:'test',date:'2026-12-28',reason:'test only',version:copy.version}
  assert.deepEqual(build(copy,all,opts).packet.records.map(r=>r.id),['A01'])
})
test('Content and explicit selections restrict the brief',()=>{
  const result=build(pilot,all,{...settings,kind:'Outcome'})
  assert.deepEqual(result.packet.records.map(r=>r.id),['A02','V02','LY02','MT01','UE01','AJ01','AJ02','DD01','A04'])
  assert(!result.md.includes('scikit-learn'))
  assert(!build(pilot,new Set(['S01']),settings).md.includes('Airbnb'))
})
test('Full evidence retains source checks and indirect references',()=>{
  const {md}=build(pilot,all,{...settings,length:'Full evidence'})
  assert(md.includes('Wang13.pdf')&&md.includes('Source check'))
})
test('The featured outcome is tied to a source and can travel alone',()=>{
  const {id,value}=pilot.spotlight
  const {md,packet}=build(pilot,new Set([id]),settings)
  assert.equal(packet.records.length,1)
  assert(packet.records[0].claim.includes(value))
  assert(!md.includes('Same study as'))
  for(const paper of pilot.feature.steps.at(-1).papers) assert(md.includes(paper.url))
})
test('Dossier keeps distinct cases separate from individual claims',()=>{
  const cases=new Set(pilot.records.filter(r=>!r.comparisonOnly).map(r=>r.caseId))
  assert.equal(all.size,pilot.records.length)
  assert.equal(cases.size,25)
  assert(pilot.scope.includes(cases.size+' application and adaptation cases plus one comparison case, '+all.size+' records'))
  for (const r of pilot.records) {
    assert(r.caseId && r.attributionStatus && r.attribution && r.limit && r.history.length)
    assert.equal(new URL(r.url).protocol,'https:')
    const {packet,md}=build(pilot,new Set([r.id]),settings)
    assert.equal(packet.records.length,1)
    assert.equal(packet.records[0].caseId,r.caseId)
    assert.equal(packet.records[0].attributionStatus,r.attributionStatus)
    assert(md.includes(r.url)&&md.includes(r.attribution))
  }
})
test('Mixed findings and metric choices survive filtering and export',()=>{
  const selected=new Set(['LY01','LY02','MT01','MT02','DD02','A04'])
  for(const length of ['Compact','Standard','Full evidence']){
    const {packet,md}=build(pilot,selected,{...settings,length})
    const record=id=>packet.records.find(r=>r.id===id)
    assert(record('LY01').signals.includes('negative'))
    assert(record('LY02').signals.includes('not significant'))
    assert(record('MT02').comparisonOnly)
    assert.equal(record('MT01').stage,'production')
    assert.equal(record('LY02').stage,'live test')
    assert(record('DD02').signals.includes('other metric'))
    assert(record('A04').signals.includes('trade-off'))
    for(const r of packet.records) assert(md.includes(r.claim)&&md.includes(r.limit))
  }
})
