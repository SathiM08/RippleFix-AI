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
function navigate(hash){
  if(location.hash!==hash)window.history.pushState(null,'',hash||location.pathname)
}
function page(id){
  revealObserver?.disconnect()
  stylePage(-1)
  document.title='RippleFix AI · '+(id==='home'?'Events':'Saved plans')
  clearTimeout(timer);revision++
  for(const item of ['home','library'])$(item).classList.toggle('active',id===item)
  window.scrollTo(0,0)
}
async function home(){
  navigate('')
  page('home')
  const rev=revision
  const data=await Promise.all([api('catalog'),api('events')])
  if(rev!==revision)return
  ;[samples,saved]=data
  $('view').innerHTML=`<section class="hero">${water()}<div class="intro"><span class="eyebrow"><i></i> Intelligent event recovery</span>
    <h1>Life changes.<br><em>Your plan adapts.</em></h1>
    <p>Turn delays and cancellations into a new schedule. Compare cost, timing and impact before you decide.</p>
    <div class="row"><button class="primary" data-action="explore">Explore events <span>↓</span></button><button class="plain" data-action="custom">Build your own ↗</button></div></div></section>
    ${saved.length?`<div class="line"><h2>My events</h2><small>Saved schedules share a vendor calendar</small></div><div class="grid">${saved.map((e,i)=>`<button class="tile" data-action="open" data-i="${i}"><h3>${esc(e.name)}</h3><p>${esc(e.date)} · ${e.tasks.length} bookings</p></button>`).join('')}</div>`:''}
    <div class="line" id="choose"><h2>Choose an event</h2><small>09 scenarios &nbsp; / &nbsp; Simulated prices in INR</small></div>
    <div class="grid gallery">${samples.map((e,i)=>`<a class="tile poster" href="#/events/${slugs[i]}" data-action="sample" data-i="${i}" style="--tint:${palette(i)[0]};--ink:${palette(i)[1]}">
      <div class="visual">${scene(i)}</div><div class="caption"><div class="row"><h3>${esc(e.name)}</h3><span class="arrow">↗</span></div>
      <p>${i===8?'Build your own schedule':esc(e.scenario)}</p>
      <small>${i===8?'Two editable bookings · Choose a colour':e.tasks.length+' bookings &nbsp; · &nbsp; '+money(sum(e))+' estimated'}</small></div></a>`).join('')}</div>`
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
// Keep addresses out of the shared demo database and recovery API.
let venueFields=[]
const serviceRules=[
  [/cake|bakery/i,'Bakeries and cake suppliers'],
  [/cater|food|lunch|dinner|meal|buffet|snack|kitchen/i,'Caterers and food suppliers'],
  [/photo|video|portrait|camera/i,'Photographers and videographers'],
  [/decor|flor|flower|balloon|mandap/i,'Decorators and florists'],
  [/electric|generator|power|inverter/i,'Electricians and generator suppliers'],
  [/sound|light|audio|\bAV\b|mic\b|speaker|DJ\b/i,'Sound and lighting providers'],
  [/transport|pickup|taxi|cab\b|cabs|van\b|ride|bus\b|shuttle|train|travel|flight/i,'Transportation providers'],
  [/equipment|rental|stage|projector|tent/i,'Event equipment rental'],
  [/venue|hall|room|auditorium|banquet|hotel|studio/i,'Event venues'],
  [/clinic|consultation|doctor/i,'Medical clinics'],
  [/lab visit|diagnostic/i,'Diagnostic laboratories'],
  [/ceremony|ritual|priest/i,'Ceremony priests']
]
function serviceFor(task){
  for(const text of [task.name,task.vendor]){
    const match=serviceRules.find(([pattern])=>pattern.test(text))
    if(match)return match[1]
  }
  return task.name.trim()+' services'
}
const mapURL=query=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query)
const addressText=()=>venueFields.map(s=>s.trim()).filter(Boolean).join(', ')
function assistIcon(kind){
  const paths={
    pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
    phone:'M4 3h5l1 5-3 2q2 5 7 7l2-3 5 1v5Q6 23 3 5Z',
    search:'M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0ZM15 15l6 6',
    share:'M4 12l16-9-6 18-3-7-7-2ZM11 14l9-11'
  }
  return `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[kind]}"/></svg>`
}
function assistPanel(){
  return `<section class="panel assist">
    <div class="row"><h3>${assistIcon('pin')} RippleAssist</h3><small>Emergency help & alternative vendors</small></div>
    <div class="fields">${['Venue address','City','State','PIN code'].map((label,i)=>`<label>${label}<input data-venue="${i}" value="${esc(venueFields[i]||'')}" ${i===3?'inputmode="numeric" maxlength="6" placeholder="6 digits"':'maxlength="160"'}></label>`).join('')}</div>
    <div id="sharing" class="row"></div>
    <small>Location stays in this editor. Opening Maps or WhatsApp shares it with that service.</small>
    <details><summary>Emergency contacts & nearby services</summary>
      <div class="row calls">${[['National Emergency','112'],['Ambulance (Odisha)','108'],['Fire Service','101'],['Women Helpline','181']].map(([name,num])=>`<a href="tel:${num}">${assistIcon('phone')}${name} <b>${num}</b></a>`).join('')}</div>
      <small>Find nearby on Google Maps</small><div class="row" id="nearby"></div>
    </details></section>`
}
function externalLink(url,label,icon='pin'){
  return `<a target="_blank" rel="noopener noreferrer" href="${esc(url)}">${assistIcon(icon)}${esc(label)} ↗</a>`
}
function refreshAssist(){
  const addr=addressText(),pin=(venueFields[3]||'').trim()
  const issue=pin&&!/^\d{6}$/.test(pin)?'Enter a six-digit PIN or clear it.':!addr?'Enter a location to search or share.':''
  const url=mapURL(addr)
  $('sharing').innerHTML=issue?`<small>${issue}</small>`:`
    ${externalLink(url,'View on Maps')}
    <button data-action="address">Copy address</button>
    ${externalLink('https://wa.me/?text='+encodeURIComponent('Event location: '+addr+'\n'+url),'Share on WhatsApp','share')}`
  $('nearby').innerHTML=issue?esc(issue):['Hospitals','Police stations','Pharmacies','Ambulance services','Fire stations'].map(s=>externalLink(mapURL(s+' near '+addr),s,'search')).join('')
  const task=eventData.tasks[eventData.target]
  if(!task)return
  const service=serviceFor(task)
  for(const box of document.querySelectorAll('.alternative')){
    box.innerHTML=`<small>${esc(service)}</small>`+(issue?
      '<button data-action="locate">Find Alternative Vendor Nearby · Add location</button>':
      externalLink(mapURL(service+' near '+addr),'Find Alternative Vendor Nearby','search'))
  }
}

function editor(expand=false){
  const e=eventData,i=samples.findIndex(x=>x.category===e.category)
  stylePage(i)
  document.title=e.category+' · RippleFix AI'
  $('view').innerHTML=`<section class="banner"><div><button class="plain" data-action="home">← All events</button>
    <h1>${esc(e.category)}</h1><p>Recovery planner · Simulated vendors and costs</p>
    ${i===8?`<label>Colour theme<select data-key="theme">${customThemes.map(name=>`<option ${name===e.theme?'selected':''}>${name}</option>`).join('')}</select></label>`:''}</div>${scene(i,true)}</section>
    <section class="panel"><div class="fields">${field('Event name','name',e.name)}${field('Date','date',e.date,'date')}${field('Total budget ₹','budget',e.budget,'number')}${field('Attendees','people',e.people,'number')}</div>
    <div class="line"><h3>Report a disruption</h3><label><input type="checkbox" id="shield" ${shield?'checked':''}> RippleShield</label></div>
    <div class="fields">${field('Scenario','scenario',e.scenario)}<label>Affected booking<select data-key="target" id="target">${options(e.tasks,e.target)}</select></label>
    <label>Incident<select data-key="cancel"><option value="false">Delay</option><option value="true" ${e.cancel?'selected':''}>Cancellation</option></select></label>
    ${field('Delay (minutes)','delay',e.delay,'number')}</div>
    <div class="actions"><button data-action="store">Save event</button>${e.id?'<button class="plain danger" data-action="delete">Delete event</button>':''}<button class="primary" data-action="run">Compare recovery plans ↓</button></div></section>
    ${assistPanel()}
    <details class="editbook" ${expand||i===8?'open':''}><summary>Edit bookings & dependencies · ${e.tasks.length}</summary><p>Use the same vendor name to check shared availability. Saving an event adds its original schedule to the simulation calendar.</p>
    ${e.category==='Housewarming'?'<p>Sample vendor cutoff · 09:30. Check photography coverage against the ceremony start.</p>':''}
    <section class="panel">${e.tasks.map(booking).join('')}<div class="row"><button data-action="add">＋ Add booking</button></div></section></details><small id="subtotal"></small>
    <div id="results" aria-live="polite"></div>`
  document.querySelector('[data-key=delay]').disabled=e.cancel
  refreshAssist()
  queue(0)
}
function queue(ms=260,scroll=false){
  clearTimeout(timer)
  const rev=++revision
  $('subtotal').textContent='Original total · '+money(sum(eventData))
  $('results').innerHTML='<p>Checking schedules…</p>'
  timer=setTimeout(async()=>{
    try{
      const [data,raw]=await Promise.all([api('recover',{event:eventData,shield}),
        shield?api('recover',{event:eventData,shield:false}):null])
      if(rev!==revision)return
      plans=data.plans
      baseline=(raw||data).plans[0]
      results()
      if(scroll)$('results').scrollIntoView({behavior:reduced()?'instant':'smooth'})
    }catch(err){if(rev===revision)$('results').innerHTML='<p class="bad" role="alert">Schedule check failed · '+esc(err.message)+'</p>'}
  },ms)
}
function drawback(p,e){
  if(p.conflicts)return 'Unresolved bookings still need coordination.'
  if(p.total>e.budget)return money(p.total-e.budget)+' over budget.'
  for(const t of p.tasks){
    if(!t.parallel||!t.deps.length)continue
    const gap=t.start-Math.max(...t.deps.map(j=>p.tasks[j].start))
    if(gap>0)return t.name+' starts '+gap+' min after '+t.deps.map(j=>p.tasks[j].name).join(' and ')+'.'
  }
  if(p.cost)return 'Replacement fees add '+money(p.cost)+'.'
  const latest=p.tasks.reduce((a,b)=>a.shift>b.shift?a:b)
  return latest.shift?latest.name+' moves '+latest.shift+' min later.':'Vendor availability still needs confirmation.'
}

function drafts(p,e){
  if(p.conflicts||!shield)return '<p>Enable RippleShield and clear all conflicts to prepare WhatsApp updates.</p>'
  const sorted=[...p.tasks].sort((a,b)=>a.start-b.start)
  const subject=e.name+' · '+e.date
  const times=t=>t.name+' — '+range(t)
  const changed=sorted.filter(t=>t.changed)
  const roster=changed.length?changed:sorted
  const updates=roster.map(t=>times(t)+' ('+t.vendor+')').join('\n')
  const audience=sorted.map(times).join('\n')
  const box=(id,title,body)=>`<article><h3>${title}</h3>
    <textarea id="${id}" aria-label="${title} WhatsApp message" rows="6" readonly>${esc(body)}</textarea>
    <button data-action="copy" data-copy="${id}">Copy ${title.toLowerCase()} message</button></article>`
  return `<section class="panel drafts"><h2>WhatsApp updates</h2>
    <p>${p.name} · Review these draft messages before sharing. Nothing is sent automatically.</p>
    <div class="grid">
      <article><h3>Vendor</h3><label>Booking<select id="recipient">${options(p.tasks,Math.max(0,p.tasks.findIndex(t=>t.changed)))}</select></label>
      <textarea id="vendorText" aria-label="Vendor WhatsApp message" rows="5" readonly></textarea>
      <button data-action="copy" data-copy="vendorText">Copy vendor message</button></article>
      ${box('crewText','Volunteer',`Hi team! Proposed schedule for ${subject}\n${updates}\nPlease check your assignments, coordinate with the vendors listed and flag any timing issues. Thank you!`)}
      ${box('guestText','Attendee',`Hello! Here’s the proposed schedule for ${subject}\n${audience}\nPlease plan your arrival accordingly. We’ll confirm the final timings shortly. Thank you for your flexibility!`)}
    </div></section>`
}
function updateVendor(){
  const select=$('recipient')
  if(!select)return
  const t=plans[choice].tasks[+select.value]
  $('vendorText').value=`Hello! Could you confirm availability for ${t.name} at ${eventData.name} on ${eventData.date}?\nVendor: ${t.vendor}\nProposed time: ${range(t)}\nPlease let us know if this works and whether any extra charges apply. Thank you!`
}

function mapStatus(t,i){
  const raw=baseline.tasks[i]
  const incident=i===eventData.target&&(eventData.cancel||eventData.delay>0)
  if(t.conflict)return 'Disrupted'
  if(shield&&(t.changed||raw.conflict||raw.changed))return 'Recovered'
  if(incident)return 'Disrupted'
  return t.changed?'Affected':'On time'
}

function dependencyMap(p){
  const tasks=p.tasks,t=tasks[focusTask]
  const children=i=>tasks.flatMap((x,j)=>x.deps.includes(i)?[j]:[])
  const downstream=new Set(children(focusTask))
  downstream.forEach(i=>children(i).forEach(j=>downstream.add(j)))
  const names=ids=>ids.map(i=>esc(tasks[i].name)).join(', ')||'None'
  function badge(x,i){
    const status=mapStatus(x,i)
    const source=baseline.tasks[i].conflict||(i===eventData.target&&(eventData.cancel||eventData.delay>0))
    const initial=source?'Disrupted':'Affected'
    return `<span class="mapstate">${status==='Recovered'?`<span class="${initial}">${initial}</span> → `:''}<span class="${status}">${status}</span></span>`
  }
  return `<div class="line"><h3>Ripple Map</h3><small>Select a booking to trace its dependencies</small></div>
    <div class="flow">${tasks.map((x,i)=>`<button class="node ${mapStatus(x,i)} ${i===focusTask?'selected':downstream.has(i)?'linked':''}" data-action="focus" data-i="${i}">${badge(x,i)}<small>${x.deps.length?'From '+x.deps.map(j=>'#'+(j+1)).join(' + ')+' →':'Independent'}</small>#${i+1} ${esc(x.name)}<small class="${x.conflict?'bad':x.changed?'good':''}">${clock(x.start)} · ${x.conflict?'Conflict':x.shift?'+'+x.shift+' min':x.changed?'Reassigned':'On time'}</small></button>`).join('')}</div>
    <p><b>${esc(t.name)}</b> · ${t.parallel?'Starts with or after':'Waits for'} — ${names(t.deps)}<br>Downstream → ${names([...downstream])}</p>`
}
function comparison(p,e){
  return `<div class="metrics">
    <div><small>Recovery score</small>${gauge(p.score)}</div>
    <div><small>Estimated human impact</small><strong>~<span data-number="${p.impact}">${p.impact}</span> of ${e.people} people</strong><meter max="${e.people}" value="${p.impact}"></meter></div>
    <div><small>Changed or at risk</small><strong><span data-number="${p.affected}">${p.affected}</span> of ${p.tasks.length} bookings</strong></div></div>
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
  const originalFinish=Math.max(...e.tasks.map(t=>t.start+t.duration))
  $('results').innerHTML=`<div class="line"><h2>Recovery plans</h2><span class="tag ${shield?'':'bad'}">RippleShield ${shield?'on':'off · preview only'}</span></div>
  <p>Backup vendors add 30 minutes and 20% (minimum ₹150). Priority replacements add 40% (minimum ₹300). Plans can match when the same schedule wins.</p><br>
  <div class="grid">${plans.map((x,i)=>`<div class="optionWrap"><button class="plan ${choice===i?'selected':''}" data-action="plan" data-i="${i}" aria-pressed="${choice===i}"><h3>${x.name}</h3><strong>${money(x.total)}</strong>
  <small>Extra cost ${money(x.cost)} · Ends ${clock(x.finish)}</small>
  <small>Finish delay · ${Math.max(0,x.finish-originalFinish)} min</small>
  <small class="trade"><b>Drawback</b> · ${esc(drawback(x,e))}</small>
  <span class="${x.total>e.budget?'bad':'good'}">${x.total>e.budget?money(x.total-e.budget)+' over budget':'Within budget'}</span>
  <small>${x.tasks.filter(t=>t.fee).length} replacement${x.tasks.filter(t=>t.fee).length===1?'':'s'} · ${x.tasks.reduce((n,t)=>n+t.shift,0)} min total shift</small>
  <span class="${x.conflicts?'bad':'good'}">${x.conflicts} unresolved ${x.conflicts===1?'conflict':'conflicts'}</span></button><div class="alternative"></div></div>`).join('')}</div>
  <p class="manual">RippleAssist · Google Maps shows listings, addresses, ratings, contact numbers and directions where available. Contact vendors directly to confirm availability and prices.</p>
  <div class="checksDone"><b>Schedule validation</b> · Inputs and dependencies valid · <span class="${p.conflicts?'bad':'good'}">${p.conflicts?p.conflicts+' unresolved':'No conflicts'}</span> · <span class="${p.total>e.budget?'bad':'good'}">${p.total>e.budget?'Over budget':'Within budget'}</span></div>
  ${timeline(p,e)}<section class="panel"><h2>${p.name}</h2><div id="map">${dependencyMap(p)}</div>${comparison(p,e)}
  <div class="actions"><button class="primary" data-action="save" ${!shield||p.conflicts?'disabled':''}>Save proposal</button></div></section>${drafts(p,e)}`
  refreshAssist()
  updateVendor()
  animateResults()
}
async function library(){
  navigate('#/saved')
  page('library')
  const rev=revision
  historyRows=await api('history')
  if(rev!==revision)return
  $('view').innerHTML='<h2>Saved plans</h2><p>Proposals only. Saving a plan does not reserve a vendor.</p>'+(
    historyRows.map((p,i)=>`<section class="panel"><h3>${esc(p.event?.name||'Housewarming')} · ${esc(p.name)}</h3><p>${esc(p.event?.date||'Legacy plan')} · +${money(p.cost)} · ${p.conflicts} conflicts</p>${p.event?`<details><summary>View comparison</summary>${comparison(p,p.event)}</details><button data-action="restore" data-i="${i}">Open as copy</button>`:''}</section>`).join('')||'<section class="panel">No saved plans yet.</section>')
}
function openEvent(e){
  const idx=samples.findIndex(x=>x.category===e.category)
  navigate(e.id?'#/saved-event/'+e.id:'#/events/'+slugs[idx])
  page('home')
  venueFields=[]
  eventData=structuredClone(e)
  choice=0;focusTask=e.target;shield=true
  editor()
}
$('view').addEventListener('input',({target:el})=>{
  if(el.hasAttribute('data-venue')){
    venueFields[Number(el.dataset.venue)]=el.value
    return refreshAssist()
  }
  if(el.id==='recipient')return updateVendor()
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
    if(k==='theme'){
      stylePage(8)
      document.querySelector('.banner .scene').outerHTML=scene(8,true)
      return
    }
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
  const b=ev.target.closest('[data-action]')
  if(!b)return
  if(b.tagName==='A'){
    if(ev.metaKey||ev.ctrlKey||ev.shiftKey)return
    ev.preventDefault()
  }
  const a=b.dataset.action,i=Number(b.dataset.i),e=eventData
  try{
    if(a==='locate'){
      const pin=venueFields[3]?.trim()
      const input=document.querySelector(pin?'[data-venue="3"]':'[data-venue="0"]')
      input.focus();input.scrollIntoView({block:'center'})
    }
    if(a==='address'){
      const value=addressText()
      try{
        await navigator.clipboard.writeText(value)
        toast('Venue address copied')
      }catch{window.prompt('Copy the venue address',value)}
    }
    if(a==='copy'){
      const box=$(b.dataset.copy)
      try{
        await navigator.clipboard.writeText(box.value)
        toast('Copied for WhatsApp')
      }catch{
        box.focus();box.select()
        toast(document.execCommand('copy')?'Copied for WhatsApp':'Message selected. Use Copy to copy it.')
      }
    }
    if(a==='explore')$('choose').scrollIntoView({behavior:reduced()?'instant':'smooth'})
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
      editor(true)
      document.querySelector('[data-task="'+(e.tasks.length-1)+'"] input').select()
    }
    if(a==='remove'&&e.tasks.length>1){
      e.tasks.splice(i,1)
      for(const t of e.tasks)t.deps=t.deps.filter(j=>j!==i).map(j=>j>i?j-1:j)
      e.target=e.target===i?0:e.target>i?e.target-1:e.target
      focusTask=e.target;editor(true)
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
      queue(0,true)
    }
    if(a==='plan'){choice=i;results()}
    if(a==='focus'||a==='trace'){
      focusTask=i
      const scroll=$('map').querySelector('.flow').scrollLeft
      $('map').innerHTML=dependencyMap(plans[choice])
      drawLinks()
      $('map').querySelector('.flow').scrollLeft=scroll
      if(a==='trace')$('map').querySelector('.selected').scrollIntoView({block:'center',inline:'center',behavior:reduced()?'instant':'smooth'})
    }
    if(a==='save'){
      b.disabled=true
      await api('save',{event:e,shield,index:choice,preview:plans[choice]})
      toast('Proposal saved · No booking made')
    }
  }catch(err){toast(err.message)}finally{b.disabled=false}
})
async function route(){
  try{
    const hash=location.hash
    if(!hash)return await home()
    const request=++revision
    if(!samples.length)samples=await api('catalog')
    if(request!==revision)return
    if(hash==='#/saved')return await library()
    const index=slugs.findIndex(slug=>hash==='#/events/'+slug)
    if(index>=0)return openEvent(samples[index])
    if(hash.startsWith('#/saved-event/')){
      saved=await api('events')
      if(request!==revision)return
      const e=saved.find(x=>'#/saved-event/'+x.id===hash)
      if(e)return openEvent(e)
    }
    await home()
  }catch(err){toast(err.message)}
}
window.addEventListener('popstate',route)
route()
