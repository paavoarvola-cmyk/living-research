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
  assert.deepEqual(result.packet.records.map(r=>r.id),['A02'])
  assert(!result.md.includes('scikit-learn'))
  assert(!build(pilot,new Set(['S01']),settings).md.includes('Airbnb'))
})
test('Full evidence retains source checks and indirect references',()=>{
  const {md}=build(pilot,all,{...settings,length:'Full evidence'})
  assert(md.includes('Wang13.pdf')&&md.includes('Source check'))
})
