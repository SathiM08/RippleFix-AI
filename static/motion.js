// Status and movement come from the paired server previews.
let baseline, revealObserver
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
function stylePage(i){
  const root=document.documentElement
  const [accent,base,light]=i<0?['#78efdc','#081620','#145466']:palette(i)
  root.style.setProperty('--mint',accent)
  root.style.setProperty('--base',base)
  root.style.setProperty('--light',light)
  root.dataset.scene=slugs[i]||'home'
}
function timeline(p,e){
  const items=p.tasks.map((t,i)=>({t,i})).sort((a,b)=>a.t.start-b.t.start||a.i-b.i)
  const prior=e.tasks.map((t,i)=>({t,i})).sort((a,b)=>a.t.start-b.t.start||a.i-b.i)
  const depths=[]
  function depth(i){
    if(depths[i]!=null)return depths[i]
    return depths[i]=Math.max(0,...p.tasks[i].deps.map(j=>depth(j)+1))
  }
  const resolved=shield && baseline.conflicts>0 && !p.conflicts
  const first=Math.min(...e.tasks.map(t=>t.start))
  const span=Math.max(1,p.finish-first)
  const pct=minutes=>100*minutes/span+'%'
  return `<section class="panel journey">
    <div class="line"><h2>Event timeline</h2><span class="tag ${p.conflicts?'bad':''}">${baseline.conflicts} before → ${p.conflicts} unresolved</span></div>
    <p class="scale"><span>${clock(first)}</span><small>Original in grey · Selected plan in colour</small><span>${clock(p.finish)}</span></p>
    <div class="timeline">${items.map(({t,i},rank)=>{
      const old=baseline.tasks[i]
      const hit=t.changed||t.conflict||old.changed||old.conflict
      const state=t.conflict?'blocked':hit?(shield?'healed':'pending'):'stable'
      const label=t.conflict?'Conflict':!hit?'On time':!shield?'Affected':t.fee?'Reassigned':t.shift?'Rescheduled':'Cleared'
      const deps=t.deps.map(j=>esc(p.tasks[j].name)).join(', ')
      const from=prior.findIndex(x=>x.i===i)
      const when=Math.min(depth(i),6)*115
      return `<button class="moment ${state}" style="--lag:${when}ms;--move:${Math.max(-3,Math.min(3,from-rank))*100}%" data-action="trace" data-i="${i}">
        <span class="pin"></span><span class="when">${t.shift?`<s>${range(e.tasks[i])}</s>`:''}${range(t)}</span>
        <span><b>${esc(t.name)}</b><small>${esc(t.vendor)}</small></span>
        <small>${deps?(t.parallel?'Starts with or after ':'After ')+deps:'Independent'}</small>
        <span class="state">${label}${t.shift?' · +'+t.shift+'m':''}</span>
        <span aria-hidden="true" class="track" style="--was:${pct(e.tasks[i].start-first)};--now:${pct(t.start-first)};--length:${pct(t.duration)}"></span></button>`
    }).join('')}</div>
    ${resolved?`<div class="cleared">✓ All booking conflicts resolved${repeat(12,i=>`<i style="--a:${i*30}deg"></i>`)}</div>`:''}</section>`
}
function gauge(score){
  return `<div class="gauge"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43"/><circle class="arc" pathLength="100" cx="50" cy="50" r="43" stroke-dasharray="${score} 100"/></svg><strong data-number="${score}">${score}</strong></div>`
}
function drawLinks(){
  const flow=document.querySelector('#map .flow')
  if(!flow)return
  const nodes=[...flow.querySelectorAll('.node')]
  const edges=plans[choice].tasks.map((t,i)=>t.deps.map(j=>{
    const x=nodes[j].offsetLeft+nodes[j].offsetWidth/2
    const y=nodes[i].offsetLeft+nodes[i].offsetWidth/2
    const top=Math.max(5,50-13*Math.abs(i-j))
    const active=i===focusTask||j===focusTask
    return `<path class="${active?'active':''}" d="M${x} 62 V${top+8}Q${x} ${top} ${x+Math.sign(y-x)*8} ${top} H${y-Math.sign(y-x)*8}Q${y} ${top} ${y} ${top+8}V59m-5 -6 5 6 5 -6"/>`
  }).join('')).join('')
  flow.querySelector('svg')?.remove()
  const w=flow.scrollWidth
  flow.insertAdjacentHTML('afterbegin',`<svg aria-hidden="true" width="${w}" height="62">${edges}</svg>`)
}
window.addEventListener('resize',drawLinks)
function animateResults(){
  drawLinks()
  revealObserver?.disconnect()
  if(reduced())return
  revealObserver=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue
      const node=entry.target
      revealObserver.unobserve(node)
      node.classList.add('playing')
      for(const counter of node.querySelectorAll('[data-number]')){
        const final=Number(counter.dataset.number),start=performance.now()
        function step(now){
          if(!counter.isConnected)return
          const fraction=Math.min(1,Math.max(0,(now-start)/850))
          counter.textContent=Math.round(final*(1-(1-fraction)**3))
          if(fraction<1)requestAnimationFrame(step)
        }
        requestAnimationFrame(step)
      }
    }
  })
  for(const node of document.querySelectorAll('#results .journey,#results .metrics,#results table'))revealObserver.observe(node)
}
