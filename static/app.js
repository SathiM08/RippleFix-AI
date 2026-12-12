const $ = id => document.getElementById(id)
const esc = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const money = n => '₹'+Number(n).toLocaleString('en-IN')
const clock = n => n==null?'':[Math.floor(n/60)%24,n%60].map(x=>String(x).padStart(2,'0')).join(':')+(n>=1440?' +'+Math.floor(n/1440)+'d':'')
const range = t => clock(t.start)+' – '+clock(t.start+t.duration)
const sum = e => e.tasks.reduce((n,t)=>n+t.cost,0)
let samples=[], saved=[], historyRows=[], eventData, shield=true, plans=[], choice=0, focusTask=0, revision=0, timer, toastTimer
async function api(path,body,method=body?'POST':'GET'){
  const r=await fetch('/api/'+path,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
  const data=await r.json()
  if(!r.ok)throw Error(data.error||'Unable to load data')
  return data
}
function toast(msg){
  clearTimeout(toastTimer)
  $('notice').textContent=msg
  $('notice').hidden=false
  toastTimer=setTimeout(()=>$('notice').hidden=true,3500)
}
const icons=[
  'M12 21 3 12C-2 4 7 0 12 7C17 0 26 4 21 12Z',
  'M2 11 12 3 22 11M5 9V21H10V14H14V21H19V9',
  'M3 21V11H21V21ZM3 15Q6 19 9 15Q12 19 15 15Q18 19 21 15M7 11V7M12 11V6M17 11V7M12 3V2',
  'M3 9 10 10 18 3Q23 1 21 6L14 13 15 21 12 22 9 15 4 18 2 16 6 12Z',
  'M3 7H21V20H3ZM8 7V4H16V7M3 12Q12 16 21 12M12 13V16',
  'M2 9 12 4 22 9 12 14ZM6 11V17Q12 22 18 17V11M22 9V17',
  'M9 3H15V9H21V15H15V21H9V15H3V9H9Z',
  'M9 18V6L21 3V15M9 18a3.5 3 0 1 1-7 0a3.5 3 0 1 1 7 0M21 15a3.5 3 0 1 1-7 0a3.5 3 0 1 1 7 0',
  'M12 4V20M4 12H20']
const colors=['#ffa9bd','#79ebc9','#ffc688','#86c7ff','#b9afff','#8fe3f7','#ffa69b','#d8a5ff','#79ebc9']
const art=`<svg viewBox="0 0 430 200" aria-hidden="true"><defs><pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#8effe3" opacity=".18"/></pattern></defs><rect width="430" height="200" fill="url(#dots)"/>
<g fill="none" stroke="#67d9c3" stroke-width="1.6"><circle cx="235" cy="100" r="130" opacity=".12"/><circle cx="235" cy="100" r="92" opacity=".26"/><circle cx="235" cy="100" r="60" opacity=".45"/>
<path d="M24 100H235Q280 100 300 58T370 24M235 100Q280 100 300 142T370 176M235 100H412"/>
${[[50,100],[142,100],[324,32],[324,168],[386,100]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#15323d"/>`).join('')}
<circle cx="235" cy="100" r="35" fill="#79ebc9"/><path d="m220 100 10 10 20-22" stroke="#103338" stroke-linecap="round" stroke-width="5"/></g></svg>`
function page(id){
  clearTimeout(timer);revision++
  for(const item of ['home','library'])$(item).classList.toggle('active',id===item)
  window.scrollTo(0,0)
}
async function home(){
  page('home')
  const rev=revision
  const data=await Promise.all([api('catalog'),api('events')])
  if(rev!==revision)return
  ;[samples,saved]=data
  $('view').innerHTML=`<section class="hero"><div><span class="eyebrow">Recovery workspace</span><h1>Get your event back on track.</h1><p>Report a delay or cancellation. See who it affects and compare three ways to recover.</p></div>${art}</section>
    ${saved.length?`<div class="line"><h2>My events</h2><small>Saved schedules share a vendor calendar</small></div><div class="grid">${saved.map((e,i)=>`<button class="tile" data-action="open" data-i="${i}"><h3>${esc(e.name)}</h3><p>${esc(e.date)} · ${e.tasks.length} bookings</p></button>`).join('')}</div>`:''}
    <div class="line"><h2>Choose an event</h2><small>Editable simulations · INR</small></div>
    <div class="grid">${samples.map((e,i)=>`<button class="tile" data-action="sample" data-i="${i}"><div class="row"><span class="icon" style="color:${colors[i]}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[i]}"/></svg></span><h3>${e.name}</h3><span class="arrow">↗</span></div>
    <p>${i===8?'Build your own schedule':e.scenario}</p><small>${i===8?'Start with two editable bookings':e.tasks.length+' bookings &nbsp; · &nbsp; '+money(sum(e))+' estimated'}</small></button>`).join('')}</div>`
}
function field(title,key,value,type='text',wide=false){
  return `<label class="${wide?'wide':''}">${title}<input data-key="${key}" type="${type}" value="${esc(type==='time'?clock(value):value)}" ${type==='number'?'min="0"':type==='text'?'maxlength="100"':''}></label>`
}
function options(tasks,index){
  return tasks.map((t,i)=>`<option value="${i}" ${index===i?'selected':''}>${i+1}. ${esc(t.name)}</option>`).join('')
}
function booking(t,i){
  return `<div class="booking" data-task="${i}">
    ${field((i+1)+'. Booking','name',t.name)}${field('Vendor','vendor',t.vendor)}
    ${field('Start','start',t.start,'time')}${field('Minutes','duration',t.duration,'number')}${field('Cost ₹','cost',t.cost,'number')}
    <details><summary>Dependencies (${t.deps.length}) · Vendor availability ${t.busy!=null?' · Busy '+clock(t.busy)+'–'+clock(t.busy+t.length):''}</summary>
    <div class="fields"><div class="checks">Depends on<br>
    ${eventData.tasks.map((p,j)=>i===j?'':`<label><input type="checkbox" data-dep="${j}" ${t.deps.includes(j)?'checked':''}> ${esc(p.name)}</label>`).join('')||'No other bookings'}</div>
    <label>Earliest start<select data-key="parallel"><option value="false">After predecessors finish</option><option value="true" ${t.parallel?'selected':''}>When predecessors start</option></select></label>
    ${field('Busy from (optional)','busy',t.busy,'time')}${field('Busy minutes','length',t.length,'number')}</div></details>
    <button class="plain danger" style="grid-column:1/-1;justify-self:end;padding:0" data-action="remove" data-i="${i}" ${eventData.tasks.length===1?'disabled':''}>Remove booking</button></div>`
}
function editor(){
  const e=eventData
  $('view').innerHTML=`<button class="plain" data-action="home">← All events</button>
    <div class="line"><h2>${esc(e.category)} planner</h2><span class="tag">Simulation · No live bookings</span></div>
    <section class="panel"><div class="fields">${field('Event name','name',e.name)}${field('Date','date',e.date,'date')}${field('Total budget ₹','budget',e.budget,'number')}${field('Attendees','people',e.people,'number')}</div>
    <div class="line"><h3>Report a disruption</h3><label><input type="checkbox" id="shield" ${shield?'checked':''}> RippleShield</label></div>
    <div class="fields">${field('Scenario','scenario',e.scenario)}<label>Affected booking<select data-key="target" id="target">${options(e.tasks,e.target)}</select></label>
    <label>Incident<select data-key="cancel"><option value="false">Delay</option><option value="true" ${e.cancel?'selected':''}>Cancellation</option></select></label>
    ${field('Delay (minutes)','delay',e.delay,'number')}</div>
    <div class="actions"><button data-action="store">Save event</button>${e.id?'<button class="plain danger" data-action="delete">Delete event</button>':''}<button class="primary" data-action="run">Compare recovery plans ↓</button></div></section>
    <h2>Bookings</h2><p>Use the same vendor name to check shared availability. Saving an event adds its original schedule to the simulation calendar.</p>
    ${e.category==='Housewarming'?'<p>Sample vendor cutoff · 09:30. Check photography coverage against the ceremony start.</p>':''}
    <section class="panel">${e.tasks.map(booking).join('')}<div class="row"><button data-action="add">＋ Add booking</button><span id="subtotal"></span></div></section>
    <div id="results" aria-live="polite"></div>`
  document.querySelector('[data-key=delay]').disabled=e.cancel
  queue(0)
}
function queue(ms=260){
  clearTimeout(timer)
  const rev=++revision
  $('subtotal').textContent='Original total · '+money(sum(eventData))
  $('results').innerHTML='<p>Checking schedules…</p>'
  timer=setTimeout(async()=>{
    try{
      const data=await api('recover',{event:eventData,shield})
      if(rev!==revision)return
      plans=data.plans;results()
    }catch(err){if(rev===revision)$('results').innerHTML='<p class="bad">'+esc(err.message)+'</p>'}
  },ms)
}
function dependencyMap(p){
  const tasks=p.tasks,t=tasks[focusTask]
  const children=i=>tasks.flatMap((x,j)=>x.deps.includes(i)?[j]:[])
  const downstream=new Set(children(focusTask))
  downstream.forEach(i=>children(i).forEach(j=>downstream.add(j)))
  const names=ids=>ids.map(i=>esc(tasks[i].name)).join(', ')||'None'
  return `<div class="line"><h3>Dependency map</h3><small>Select a booking to trace its links</small></div>
    <div class="flow">${tasks.map((x,i)=>`<button class="node ${i===focusTask?'selected':downstream.has(i)?'linked':''}" data-action="focus" data-i="${i}"><small>${x.deps.length?'From '+x.deps.map(j=>'#'+(j+1)).join(' + ')+' →':'Independent'}</small>#${i+1} ${esc(x.name)}<small class="${x.conflict?'bad':x.changed?'good':''}">${clock(x.start)} · ${x.conflict?'Conflict':x.shift?'+'+x.shift+' min':x.changed?'Reassigned':'On time'}</small></button>`).join('')}</div>
    <p><b>${esc(t.name)}</b> · ${t.parallel?'Starts with or after':'Waits for'} — ${names(t.deps)}<br>Downstream → ${names([...downstream])}</p>`
}
function comparison(p,e){
  return `<div class="metrics">
    <div><small>Recovery score</small><strong>${p.score} / 100</strong><meter max="100" value="${p.score}"></meter></div>
    <div><small>Estimated human impact</small><strong>~${p.impact} of ${e.people} people</strong><meter max="${e.people}" value="${p.impact}"></meter></div>
    <div><small>Changed or at risk</small><strong>${p.affected} of ${p.tasks.length} bookings</strong></div></div>
    <small>Impact assumes equal attendance across bookings. Score reflects delay, changed bookings, conflicts and budget overrun.</small>
    <p>Disruption debt · ${p.tasks.reduce((n,t)=>n+(t.conflict?t.duration:0),0)} unresolved booking minutes</p>
    ${p.tasks.map(t=>t.parallel&&t.deps.length?`<p>${esc(t.name)} coverage gap · ${Math.max(0,t.start-Math.max(...t.deps.map(j=>p.tasks[j].start)))} min</p>`:'').join('')}
    <div class="line"><h3>Before &amp; after</h3><small>Simulated availability and fees</small></div>
    <table><thead><tr><th>Booking</th><th>Before</th><th>After</th></tr></thead><tbody>
    ${p.tasks.map((t,i)=>`<tr><td>${esc(t.name)}<small>${money(t.cost)}${t.fee?' + '+money(t.fee):''}</small></td>
    <td>${range(e.tasks[i])}<small>${esc(e.tasks[i].vendor)}</small></td>
    <td class="${t.conflict?'bad':t.changed?'good':''}">${range(t)}<small>${esc(t.vendor)}</small>
    ${t.issues.length?`<small class="${t.conflict?'bad':'good'}">${t.conflict?'Unresolved':'Avoided'} · ${esc(t.issues.join(', '))}</small>`:''}</td></tr>`).join('')}</tbody></table>`
}
function results(){
  const e=eventData,p=plans[choice]
  $('results').innerHTML=`<div class="line"><h2>Recovery plans</h2><span class="tag ${shield?'':'bad'}">RippleShield ${shield?'on':'off · preview only'}</span></div>
  <p>Backup vendors add 30 minutes and 20% (minimum ₹150). Priority replacements add 40% (minimum ₹300). Plans can match when the same schedule wins.</p><br>
  <div class="grid">${plans.map((x,i)=>`<button class="plan ${choice===i?'selected':''}" data-action="plan" data-i="${i}" aria-pressed="${choice===i}"><h3>${x.name}</h3><strong>${money(x.total)}</strong>
  <small>+${money(x.cost)} · Ends ${clock(x.finish)}</small>
  <span class="${x.total>e.budget?'bad':'good'}">${x.total>e.budget?money(x.total-e.budget)+' over budget':'Within budget'}</span>
  <small>${x.tasks.filter(t=>t.fee).length} replacements · ${x.tasks.reduce((n,t)=>n+t.shift,0)} min total shift</small>
  <span class="${x.conflicts?'bad':'good'}">${x.conflicts} unresolved ${x.conflicts===1?'conflict':'conflicts'}</span></button>`).join('')}</div>
  <section class="panel"><h2>${p.name}</h2><div id="map">${dependencyMap(p)}</div>${comparison(p,e)}
  <div class="actions"><button class="primary" data-action="save" ${!shield||p.conflicts?'disabled':''}>Save proposal</button></div></section>`
}
async function library(){
  page('library')
  const rev=revision
  historyRows=await api('history')
  if(rev!==revision)return
  $('view').innerHTML='<h2>Saved plans</h2><p>Proposals only. Saving a plan does not reserve a vendor.</p>'+(
    historyRows.map((p,i)=>`<section class="panel"><h3>${esc(p.event?.name||'Housewarming')} · ${esc(p.name)}</h3><p>${esc(p.event?.date||'Legacy plan')} · +${money(p.cost)} · ${p.conflicts} conflicts</p>${p.event?`<details><summary>View comparison</summary>${comparison(p,p.event)}</details><button data-action="restore" data-i="${i}">Open as copy</button>`:''}</section>`).join('')||'<section class="panel">No saved plans yet.</section>')
}
function openEvent(e){
  page('home')
  eventData=structuredClone(e)
  choice=0;focusTask=e.target;shield=true
  editor()
}
$('view').addEventListener('input',({target:el})=>{
  const e=eventData, k=el.dataset.key, row=el.closest('[data-task]')
  if(!e||(!k&&!row&&el.id!=='shield'))return
  const obj=row?e.tasks[+row.dataset.task]:e
  if(el.id==='shield')shield=el.checked
  else if(el.hasAttribute('data-dep')){
    const j=+el.dataset.dep
    obj.deps=el.checked?[...obj.deps,j]:obj.deps.filter(v=>v!==j)
  }else if(k){
    let v=el.value
    if(el.type==='time')v=v?Number(v.slice(0,2))*60+Number(v.slice(3)):null
    if(el.type==='number'||k==='target')v=v===''?null:Number(v)
    if(k==='parallel'||k==='cancel')v=v==='true'
    obj[k]=v
    if(k==='target')focusTask=v
    if(k==='cancel')document.querySelector('[data-key=delay]').disabled=v
    if(row&&k==='name'){
      $('target').options[+row.dataset.task].text=(+row.dataset.task+1)+'. '+v
      for(const box of document.querySelectorAll('[data-dep="'+row.dataset.task+'"]'))box.parentNode.lastChild.textContent=' '+v
    }
  }
  if(row)row.querySelector('summary').textContent='Dependencies ('+obj.deps.length+') · Vendor availability'+(obj.busy!=null?' · Busy '+clock(obj.busy)+'–'+clock(obj.busy+obj.length):'')
  queue()
})
document.addEventListener('click',async ev=>{
  const b=ev.target.closest('button[data-action]')
  if(!b)return
  const a=b.dataset.action,i=Number(b.dataset.i),e=eventData
  try{
    if(a==='home')await home()
    if(a==='library')await library()
    if(a==='custom'||a==='sample'){
      if(!samples.length)samples=await api('catalog')
      openEvent(samples[a==='custom'?8:i])
      if(a==='custom')document.querySelector('[data-key=name]').select()
    }
    if(a==='open')openEvent(saved[i])
    if(a==='restore'){
      const copy=structuredClone(historyRows[i].event)
      delete copy.id;openEvent(copy)
    }
    if(a==='add'){
      if(e.tasks.length>=50)return toast('Maximum 50 bookings')
      const last=e.tasks.at(-1)
      e.tasks.push({name:'Booking '+(e.tasks.length+1),vendor:'Vendor '+(e.tasks.length+1),duration:60,start:Math.min(1439,last.start+last.duration),cost:0,deps:[],parallel:false,busy:null,length:60})
      editor()
      document.querySelector('[data-task="'+(e.tasks.length-1)+'"] input').select()
    }
    if(a==='remove'&&e.tasks.length>1){
      e.tasks.splice(i,1)
      for(const t of e.tasks)t.deps=t.deps.filter(j=>j!==i).map(j=>j>i?j-1:j)
      e.target=e.target===i?0:e.target>i?e.target-1:e.target
      focusTask=e.target;editor()
    }
    if(a==='store'){
      b.disabled=true
      const result=await api('events',e)
      e.id=result.id
      if(eventData===e&&$('results'))editor()
      toast('Event saved to the simulation calendar')
    }
    if(a==='delete'&&confirm('Remove this event from the simulated calendar?')){
      await api('events/'+e.id,undefined,'DELETE');await home()
    }
    if(a==='run'){
      queue(0);$('results').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
    }
    if(a==='plan'){choice=i;results()}
    if(a==='focus'){
      focusTask=i
      const scroll=$('map').querySelector('.flow').scrollLeft
      $('map').innerHTML=dependencyMap(plans[choice])
      $('map').querySelector('.flow').scrollLeft=scroll
    }
    if(a==='save'){
      b.disabled=true
      await api('save',{event:e,shield,index:choice,preview:plans[choice]})
      toast('Proposal saved · No booking made')
    }
  }catch(err){toast(err.message)}finally{b.disabled=false}
})
home().catch(err=>toast(err.message))
