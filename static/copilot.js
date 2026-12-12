// Local guidance only. The planner owns the schedule and its validation.
;(()=>{
  const box=$('chatBox'),toggle=$('chatToggle'),log=$('chatLog'),input=$('chatText')
  function show(open){
    box.hidden=!open
    toggle.setAttribute('aria-expanded',String(open))
    if(open)log.scrollTop=log.scrollHeight
    ;(open?input:toggle).focus()
  }
  toggle.onclick=()=>show(box.hidden)
  $('chatClose').onclick=()=>show(false)
  $('copilot').onkeydown=e=>{if(e.key==='Escape')show(false)}

  function answer(question){
    const q=question.toLowerCase()
    const event=$('results')?eventData:null
    const plan=$('map')?plans[choice]:null
    const link=(text,label,selector)=>event?[text,label,selector]:[text+' Open an event to use this feature.','Choose an event','#choose']
    if(/emerg|helpline|ambulance|police|hospital|fire|urgent|unsafe|danger/.test(q))
      return link('In India, call 112 for immediate danger. Odisha ambulance 108, fire 101, women’s helpline 181. RippleAssist also links to nearby emergency services.','Emergency contacts','.assist details')
    if(/near|alternative|backup|replace|find (a |an )?vendor|rippleassist/.test(q))
      return link('Enter your venue or city in RippleAssist. Select the affected booking and use Find Alternative Vendor Nearby under a plan. Confirm availability and price directly with the provider.','Open RippleAssist','.assist')
    if(/cancel|no.show|dropped out|backed out|unavailable/.test(q))
      return link('Select the affected booking, set Incident to Cancellation and enable RippleShield. Compare the proposed replacements, then contact the vendor before committing.','Report cancellation','[data-key="cancel"]')
    if(/whats\s*app|notif|message|inform|update|share/.test(q))
      return link('Choose a conflict-free plan with RippleShield on. Review and copy the vendor, volunteer or attendee draft into WhatsApp. Nothing is sent automatically.',document.querySelector('.drafts')?'View drafts':'Check plans',document.querySelector('.drafts')?'.drafts':'#results')
    if(/budget|cheap|money|cost|price|save money|afford/.test(q)){
      const cheapest=plan&&plans.reduce((a,b)=>a.total<=b.total?a:b)
      return link(cheapest?`${cheapest.name} has the lowest estimated total at ${money(cheapest.total)}. Your budget is ${money(event.budget)}. ${cheapest.total>event.budget?'Even this option exceeds it. Review booking costs.':'This fits your budget.'} Check conflicts before choosing.`:'Set a total budget and compare Money Saver with the other plans. Check replacement fees and timing gaps.','Review budget','[data-key="budget"]')
    }
    if(/impact|ripple|cascad|depend|affected|domino/.test(q))
      return link((plan?`${plan.name} has ${plan.affected} changed or at-risk bookings out of ${plan.tasks.length}. `:'')+'A change can push dependent bookings later. Select a Ripple Map node to trace the effect. Red means disrupted, amber affected and green recovered.',plan?'Trace impact':'Review schedule',plan?'#map':'#results')
    if(/best|plan|recover|recommend|choose|option/.test(q)){
      if(plan){
        const eligible=plans.filter(p=>!p.conflicts&&p.total<=event.budget)
        const best=eligible.sort((a,b)=>b.score-a.score||a.total-b.total)[0]
        return [!shield?'Turn on RippleShield to compare protected options.':best?`I’d choose ${best.name}. It has the highest recovery score within budget among conflict-free plans (${best.score}/100), costs ${money(best.total)} and finishes at ${clock(best.finish)}. Confirm vendor availability.`:'No conflict-free plan fits your budget. Review the costs and affected bookings.','Compare plans','#results']
      }
      return link('Money Saver prioritizes cost, Minimum Disruption balances changes and fees, and Time Saver prioritizes earlier starts.','Compare plans','#results')
    }
    if(/delay|late|postpone|reschedule|timing|running behind/.test(q))
      return link('Select the affected booking and Delay, then enter the number of minutes. Compare the finish times and check the timeline for downstream changes.','Report delay','[data-key="cancel"]')
    return ['I can help with cancellations, nearby vendors, delays, budgets, emergency contacts, plan selection, ripple impact and WhatsApp updates. Try “Which plan is best?”']
  }
  function append(text,mine=false){
    const p=document.createElement('p')
    p.textContent=text
    if(mine)p.className='mine'
    log.append(p)
    return p
  }
  function ask(text){
    if(!text.trim())return
    append(text,true)
    const [reply,label,selector]=answer(text)
    const bubble=append(reply)
    if(label){
      const action=document.createElement('button')
      action.textContent=label+' →'
      action.onclick=async()=>{
        show(false)
        if(selector==='#choose'&&!$('choose'))await home()
        const target=document.querySelector(selector)
        if(!target)return toast('Open an event and ask again for the current schedule.')
        if(target.tagName==='DETAILS')target.open=true
        target.scrollIntoView({block:'center',behavior:reduced()?'instant':'smooth'})
      }
      bubble.append(action)
    }
    input.value=''
    log.scrollTop=log.scrollHeight
  }
  $('chatForm').onsubmit=e=>{e.preventDefault();ask(input.value.trim())}
  for(const question of ['Best plan?','Vendor cancelled?','Vendors nearby?','Event delayed?','Budget tips?','Ripple impact?','WhatsApp updates?','Emergency help?']){
    const b=document.createElement('button')
    b.textContent=question
    b.onclick=()=>ask(question)
    $('chatIdeas').append(b)
  }
})()
