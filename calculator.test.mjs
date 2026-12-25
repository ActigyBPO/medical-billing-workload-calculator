import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

// Run the actual calculator engine offline. No duplicated implementation or build step.
const read = name => readFileSync(new URL(name, import.meta.url), 'utf8')
const source = read('calculator.html').match(/<script id="model">([\s\S]*?)<\/script>/)[1]
const {run, defaults, csvFor} = runInNewContext(source + '\n;({run,defaults,csvFor})')
const calc = (changes={}) => run({...defaults,...changes})
// The published CSV snapshot uses unquoted fields with no embedded commas.
const [headers,...lines] = read('billing-time-by-channel.csv').trimEnd().split(/\r?\n/).map(s=>s.split(','))
const rows = lines.map(r=>{
  assert.equal(r.length,headers.length)
  return Object.fromEntries(headers.map((name,i)=>[name,r[i]]))
})
test('CSV export includes the methodology and version',()=>{
  const text = csvFor(calc())
  assert.ok(text.includes('https://actigy.com/resources/'))
  assert.ok(text.includes('1.0.0'))
})
test('negative, empty and nonfinite numeric inputs are rejected',()=>{
  for(const n of [-1,'',Infinity,NaN]) assert.throws(()=>calc({volume:n}))
})

test('mixed-channel claim status example',()=>{
  const r=calc().out
  assert.equal(r.gross_hours_released,112.5)
  assert.equal(r.extra_hours,12.5)
  assert.equal(r.net_hours_released,100)
})
test('all eight manual and available partial estimates match the CSV',()=>{
  assert.equal(rows.length,8)
  rows.forEach((row,task)=>{
    const allManual=calc({task,man:1000,part:0,extra:0}).out
    assert.equal(allManual.task_name,row.task)
    assert.equal(allManual.manual_min,Number(row.manual_min))
    assert.equal(allManual.electronic_min,Number(row.electronic_min))
    assert.equal(allManual.net_hours_released.toFixed(2),row.manual_extra_hours_per_1000)
    if (row.partial_min==='') {
      assert.throws(()=>calc({task}),/No partial time/)
      assert.equal(calc({task,man:0,part:1000,minsP:6,extra:0}).out.partial_min,6)
    } else {
      const partial=calc({task,man:0,part:1000,extra:0}).out
      assert.equal(partial.net_hours_released.toFixed(2),row.partial_extra_hours_per_1000)
    }
  })
})
test('break-even and losses are preserved',()=>{
  assert.equal(calc({extra:450}).out.net_hours_released,0)
  assert.equal(calc({extra:500}).out.net_hours_released,-12.5)
})
test('a local override replaces only the selected minutes',()=>{
  assert.equal(calc({minsM:13}).out.net_hours_released,50)
  assert.equal(calc({man:0,part:0,extra:0}).out.net_hours_released,0)
})
test('reject invalid channel counts and fractional volumes',()=>{
  for(const x of [{man:251},{volume:12.3},{extra:1001},{task:8}]) assert.throws(()=>calc(x))
})
