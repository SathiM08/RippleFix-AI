// A self-contained homepage illustration. This clock never touches the planner.
function water(){
  return '<ripple-core class="ocean"></ripple-core>'
}

;(()=>{
  const TAU=2*Math.PI, W=660, H=470, period=11, impact=2.55
  const sky=[118,197,255], amber=[255,190,104], emerald=[99,236,187]
  const clamp=x=>Math.min(1,Math.max(0,x))
  function ease(x){x=clamp(x);return x*x*(3-2*x)}
  const fade=(a,b,t)=>ease((t-a)/(b-a))
  const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t))
  const ink=(rgb,a=1)=>'rgba('+rgb.join(',')+','+clamp(a)+')'
  const panelData=[
    ['Venue',159,81,1,'M2 21H22M4 21V10H20V21M2 9L12 3L22 9ZM8 13V18M12 13V18M16 13V18'],
    ['Catering',501,81,2,'M2 18H22M4 15A8 8 0 0 1 20 15ZM12 7V4M10 4H14M5 21H19'],
    ['Schedule',94,229,0,'M5 5H19Q21 5 21 7V19Q21 21 19 21H5Q3 21 3 19V7Q3 5 5 5ZM3 10H21M7 3V7M17 3V7M7 14H10M14 14H17M7 17H10'],
    ['Guests',566,229,3,'M15 8A4 4 0 1 1 7 8A4 4 0 1 1 15 8ZM3 21V19Q3 14 11 14Q18 14 18 19V21M18 5Q23 8 18 11M20 15Q23 16 23 21'],
    ['Budget',158,377,5,'M20 8H5C1 8 2 4 5 4H18V8M3 6V18Q3 21 6 21H21V8M21 12H16A2.5 2.5 0 0 0 16 17H21ZM17 14.5H18'],
    ['Transport',502,377,4,'M3 17V9L5 4Q12 2 19 4L21 9V17Q21 19 19 19H5Q3 19 3 17ZM3 11H21M7 15H8M16 15H17M6 19V21M18 19V21M12 5V11']
  ].map(([name,x,y,order,d])=>({name,x,y,order,icon:new Path2D(d)}))

  // Revolve a water profile around the vertical axis. Shade once in object space
  // with surface normals, water's index of refraction and a studio environment.
  let drop
  function crystal(){
    if(drop)return drop
    const image=document.createElement('canvas')
    const w=image.width=240,h=image.height=324
    const c=image.getContext('2d'),pixels=c.createImageData(w,h)
    const radius=t=>Math.sqrt(Math.max(0,1-(2*t-1)**2))*(.18+1.22*t)
    const bell=(x,width)=>Math.exp(-((x/width)**2))
    for(let j=0;j<h;j++){
      const v=(j+.5)/h,r=radius(v)
      const slope=(radius(v+.0001)-radius(v-.0001))/.0002*w/(2*h)
      const f=1/Math.hypot(1,slope)
      for(let i=0;i<w;i++){
        const u=(2*(i+.5)/w-1)/r
        if(Math.abs(u)>1)continue
        const x=u*f,y=-slope*f,z=Math.sqrt(1-u*u)*f
        const fresnel=.021+.979*(1-z)**5
        const bend=2*(Math.acos(z)-Math.asin(z/1.333))
        const refracted=Math.sin(bend)/Math.max(.001,Math.hypot(x,y))
        const rx=x*refracted,ry=y*refracted
        const sx=2*x*z,sy=2*y*z
        const horizon=bell(ry-.32+.16*rx,.055)
        const caustic=bell(ry-.53+.15*rx,.18)*(.65+.35*rx)
        const gleam=bell(sx+.72,.13)*bell(sy+.48,.3)+.7*bell(sx-.88,.085)*bell(sy+.12,.5)
        const rim=bell(z-.24,.095),base=bell(v-.88,.08)
        const light=gleam*1.65+rim*.46+fresnel*.95+horizon*.52+caustic*.52
        const p=(j*w+i)*4
        pixels.data[p]=5+24*base+light*249
        pixels.data[p+1]=24+61*Math.abs(rx)+65*caustic+38*base+light*254
        pixels.data[p+2]=47+82*Math.abs(rx)+80*caustic+66*base+light*250
        pixels.data[p+3]=255
      }
    }
    c.putImageData(pixels,0,0)
    drop=image
    return drop
  }

  function gradient(g,stops){
    for(const [t,color] of stops)g.addColorStop(t,color)
    return g
  }
  function oval(c,x,y,w,h,paint,width=0){
    c.beginPath();c.ellipse(x,y,w,h,0,0,TAU)
    if(width){c.lineWidth=width;c.strokeStyle=paint;c.stroke()}
    else{c.fillStyle=paint;c.fill()}
  }
  function halo(c,x,y,r,color,alpha,aspect=1){
    c.save();c.translate(x,y);c.scale(1,aspect)
    const g=gradient(c.createRadialGradient(0,0,0,0,0,r),[[0,ink(color,alpha)],[.4,ink(color,alpha*.36)],[1,ink(color,0)]])
    c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()
  }
  function metal(c,x,y,length,color){
    return gradient(c.createLinearGradient(x-length,y,x+length,y+12),[
      [0,'#798ca6'],[.08,'#f2faff'],[.2,'#586e90'],[.4,'#b6d1ea'],
      [.53,'#f7fbff'],[.63,ink(color)],[.81,'#435d7c'],[.95,'#e1f0ff'],[1,'#6486a8']])
  }
  function background(c){
    halo(c,330,214,319,[32,90,181],.39,.78)
    halo(c,330,290,272,[38,117,223],.38,.33)
    // Broken silver reflections across the water plane.
    for(let i=1;i<240;i++){
      const x=Math.sin(i*91.83)*285,y=Math.sin(i*11.17)*88
      const alpha=.16*clamp(1-Math.hypot(x/278,y/90))
      oval(c,330+x,296+y,2+9*(i%11)/10,.55,ink(sky,alpha))
    }
    for(let i=0;i<55;i++){
      oval(c,330+Math.sin(i*183)*295,230+Math.sin(i*13)*196,i%3*.36+.4,.9,ink(sky,.35))
    }
  }
  function surface(c,t,tint){
    c.save();c.translate(330,292)
    halo(c,0,0,120,tint,.45,.27)
    for(let i=0;i<6;i++){
      const p=(t/5.5+i/6)%1,r=33+263*p
      const a=(1-p)**1.55
      oval(c,0,0,r,r*.255,ink(tint,.51*a),1.45)
      oval(c,0,2,r+5,r*.255+1,ink([220,238,255],.33*a),.8)
    }
    for(let i=0;i<8;i++)oval(c,Math.sin(i*8+t*TAU/period)*6,i*6+8,46-i*5,1.2,ink(tint,.22-i*.022))
    c.restore()
  }
  function core(c,tint,flash){
    c.save()
    const rim=metal(c,0,0,92,tint)
    halo(c,0,14,160,tint,.38,.48)
    oval(c,0,44,94,22,'#0109199e')
    for(const [y,r] of [[23,78],[12,88],[0,94]]){
      oval(c,0,y+6,r,r*.338,'#051226')
      oval(c,0,y+6,r,r*.338,ink(tint,.7),1.5)
      oval(c,0,y+3,r,r*.338,ink(tint,.43),3)
      oval(c,0,y,r,r*.338,'#091731')
      oval(c,0,y,r,r*.338,rim,2.5)
    }
    const lens=gradient(c.createRadialGradient(0,-.25,0,0,0,89),[[0,ink(tint,.8)],[.48,'#143b67'],[.86,'#071d39'],[1,ink(tint,.88)]])
    c.save();c.scale(1,.338);oval(c,0,0,89,89,lens);c.restore()
    oval(c,0,0,82,27,ink(tint,.9),1.3)
    oval(c,0,0,70,23,'#e6f4ff72',.85)
    halo(c,0,0,120,tint,.14+flash*.72,.43)
    c.textAlign='center';c.font='bold 32px "Segoe UI", sans-serif'
    c.fillStyle='#061832';c.fillText('RF',0,12)
    c.fillStyle='#f1faff';c.fillText('RF',0,10)
    c.restore()
  }
  function liquid(c,t){
    const elapsed=t-impact
    const flight=clamp(t/impact)
    const alpha=1-fade(.01,.18,elapsed)
    if(alpha>0){
      const squish=fade(-.055,.16,elapsed)
      const height=111-29*flight**3-76*squish
      const width=83+40*squish
      const bottom=-104+104*flight**2+5*squish
      c.save();c.globalAlpha=alpha
      halo(c,0,bottom-height/2,86,sky,.25)
      c.drawImage(crystal(),-width/2,bottom-height,width,height)
      c.restore()
    }
    // A short upward recoil after the crown collapses.
    if(elapsed>.36){
      const p=clamp((elapsed-.36)/1.26)
      const y=4-65*4*p*(1-p)
      if(p<1)c.drawImage(crystal(),-9,y-21,18,23)
    }
    if(t>9.22){
      const p=fade(9.22,period,t)
      c.save();c.globalAlpha=p
      halo(c,0,-159,86,sky,.25)
      c.drawImage(crystal(),-41.5*p,-159.5-55.5*p,83*p,111*p)
      c.restore()
    }
    if(elapsed<0||elapsed>1.65)return
    const p=clamp(elapsed/1.17),lift=Math.sin(Math.PI*p)**.8*(1.2-.65*p)
    const r=7+65*(1-(1-p)**2)
    c.save()
    c.globalAlpha=1-fade(.62,1,p)
    // Two projected rims of a crown with a varying, scalloped crest.
    for(const side of [-1,1]){
      const rim=new Path2D()
      for(let j=0;j<=96;j++){
        const a=Math.PI*j/96
        const crest=lift*(23+30*(.5+.5*Math.cos(11*a+side))**4+8*Math.sin(7*a))
        const x=Math.cos(a)*(r+crest*.24)
        const y=side*Math.sin(a)*r*.3-crest
        if(j===0)rim.moveTo(x,y)
        else rim.lineTo(x,y)
      }
      c.lineWidth=1.55;c.strokeStyle='#d7f4ff';c.stroke(rim)
      for(let j=48;j>=0;j--){
        const a=Math.PI*j/48
        rim.lineTo(Math.cos(a)*r*.79,side*Math.sin(a)*r*.24+2)
      }
      rim.closePath()
      c.fillStyle=gradient(c.createLinearGradient(0,-56,0,15),[[0,'#dcf8ffec'],[.42,'#73c6ef88'],[.64,'#0f4d8480'],[.85,'#97e7ffc9'],[1,'#3895ef22']])
      c.fill(rim)
    }
    c.restore()
    // Ballistic spray, projected onto the same elliptical surface as the core.
    for(let i=0;i<28;i++){
      const a=i*2.4,life=.63+.96*((i*13)%29)/29
      const q=elapsed/life
      if(q>=1)continue
      const offset=17+q*(56+i%6*16)
      const x=Math.cos(a)*offset,y=Math.sin(a)*offset*.3
      const z=4*q*(1-q)*life*life*52
      const size=3+(i%6)*1.35
      c.save();c.globalAlpha=1-fade(.79,1,q)
      c.translate(x,y-z);c.rotate(Math.atan2(Math.cos(a),1-2*q))
      c.drawImage(crystal(),-size/2,-size*.65,size,size*1.26)
      c.restore()
    }
  }

  function link(c,node,x,y,now,first,second){
    const dx=x-330,dy=y-229
    const a=[330,229],b=[330+dx*.6,229+dy*.1-22],d=[x,y],k=[x-dx*.21,y-dy*.12+(dy===0?22:0)]
    const point=p=>[0,1].map(i=>(1-p)**3*a[i]+3*(1-p)**2*p*b[i]+3*(1-p)*p*p*k[i]+p**3*d[i])
    const line=new Path2D()
    line.moveTo(...a);line.bezierCurveTo(...b,...k,...d)
    c.lineWidth=1.35;c.strokeStyle=ink(node,.51);c.stroke(line)
    function signal(p,color,strength){
      if(p<=0||p>=1)return
      const [px,py]=point(p)
      c.save();c.globalAlpha=clamp(Math.min(p,1-p)*7)*strength
      for(let i=1;i<10;i++){
        const [tx,ty]=point(Math.max(0,p-i*.012))
        oval(c,tx,ty,2.6-i*.22,2.6-i*.22,ink(color,1-i*.1))
      }
      halo(c,px,py,18,color,.88)
      oval(c,px,py,2.6,2.6,'#f6fdff')
      c.restore()
    }
    signal((now*4/period+Math.abs(dx)*.013+Math.abs(dy)*.017)%1,node,.68)
    signal((now-first+.75)/1.08,amber,1)
    signal((now-second+.75)/1.08,emerald,1)
  }

  function panel(c,item,y,color,check){
    const w=148,h=82,left=-w/2
    c.save();c.translate(item.x,y)
    const side=item.x<330?-1:1
    c.transform(1,-side*.033,0,1,0,0)
    halo(c,0,5,w*.87,color,.15,.6)
    const card=new Path2D();card.roundRect(left,-h/2,w,h,17)
    c.save();c.translate(0,6);c.fillStyle='#03091575';c.fill(card);c.restore()
    c.fillStyle=gradient(c.createLinearGradient(left,-41,left+25,43),[
      [0,'#475c78e0'],[.22,'#203656e9'],[.68,'#0d203ae8'],[1,'#172d45f0']])
    c.fill(card)
    c.save();c.clip(card)
    halo(c,0,22,w*.8,color,.46,.75)
    c.fillStyle=gradient(c.createLinearGradient(left,-40,w/2,40),[[0,'#ffffff30'],[.48,'#eef6ff04'],[1,'#ffffff1c']])
    c.beginPath();c.moveTo(left,-41);c.lineTo(w/2,-41);c.lineTo(w/2,-33);c.lineTo(left,9);c.fill()
    c.restore()
    c.lineWidth=1.45;c.strokeStyle=metal(c,0,0,w/2,color);c.stroke(card)
    c.save();c.translate(0,1.6);c.strokeStyle=ink(color,.42);c.lineWidth=1;c.stroke(card);c.restore()
    c.strokeStyle=ink(color,.82);c.lineWidth=2.4;c.beginPath();c.moveTo(-24,40);c.lineTo(24,40);c.stroke()
    c.save();c.translate(-15,-31);c.scale(1.25,1.25)
    c.lineWidth=1.55;c.strokeStyle=ink(color);c.stroke(item.icon);c.restore()
    c.font='600 20px "Segoe UI", sans-serif';c.textAlign='center';c.fillStyle='#f4f8ff'
    c.fillText(item.name,0,24)
    if(check>0){
      c.save();c.translate(w/2-13,-30);c.globalAlpha=check
      oval(c,0,0,12,12,'#0d463f');oval(c,0,0,12,12,ink(emerald),1.25)
      c.strokeStyle='#a2ffdf';c.lineWidth=2.4
      c.setLineDash([18]);c.lineDashOffset=18*(1-check)
      c.beginPath();c.moveTo(-6,0);c.lineTo(-1,4);c.lineTo(6,-4);c.stroke()
      c.restore()
    }
    c.restore()
  }
  function render(c,t,still){

    const reset=fade(9.52,10.96,t)
    const flash=fade(impact-.08,impact+.08,t)*(1-fade(impact+.08,impact+.79,t))
    const tint=mix(mix(mix(sky,amber,fade(impact,3,t)),emerald,fade(5.35,6.2,t)),sky,reset)
    const phase=TAU*t/period
    surface(c,t,tint)
    for(const [start,color] of [[impact,amber],[5.4,emerald]]){
      const age=(t-start)/2.64
      if(age>0&&age<1){
        const radius=28+age*318
        oval(c,330,229,radius,radius*.71,ink(color,.68*(1-age)),1.4)
        oval(c,330,229,radius+6,radius*.71+4,ink(color,.28*(1-age)),.9)
      }
    }
    const nodes=panelData.map(item=>{
      const first=impact+.56+item.order*.355,second=6.02+item.order*.396
      const y=item.y+4*Math.sin(phase*2+item.order*1.3)
      const worn=fade(first,first+.4,t)
      const healed=fade(second,second+.36,t)
      const color=mix(mix(mix(sky,amber,worn),emerald,healed),sky,reset)
      link(c,color,item.x,y,t,first,second)
      return {item,y,color,check:fade(second+.18,second+.54,t)*(1-reset)}
    })
    c.save();c.translate(330,229+3*Math.sin(phase*2)+flash*4)
    core(c,tint,flash)
    liquid(c,t)
    c.restore()
    for(const n of nodes)panel(c,n.item,n.y,n.color,n.check)
    if(!still){
      const steps=[[impact,3.57,'Disruption'],[3.57,5.58,'Impact analysis'],[5.58,8.47,'Replanning'],[8.47,10.4,'Recovered']]
      for(const [start,end,text] of steps){
        if(t<start||t>end)continue
        c.fillStyle=ink(tint,fade(start,start+.24,t)*(1-fade(end-.23,end,t)))
        c.font='600 17px "Segoe UI", sans-serif';c.textAlign='center'
        c.fillText(text,330,384)
      }
    }
  }

  class RippleCore extends HTMLElement{
    connectedCallback(){
      const canvas=document.createElement('canvas')
      canvas.setAttribute('role','img')
      canvas.setAttribute('aria-label','A water drop disrupts the RF core. Venue, catering, schedule, guests, budget and transport turn amber in sequence. Recovery signals reconnect the six services and confirm each in green.')
      const play=document.createElement('button')
      play.type='button'
      play.className='hero-play'
      this.replaceChildren(canvas,play)
      const c=canvas.getContext('2d')
      const motion=matchMedia('(prefers-reduced-motion: reduce)')
      let paused=motion.matches
      const layer=document.createElement('canvas')
      const backdrop=layer.getContext('2d')
      let frame=0,elapsed=0,last=null,inView=false
      const draw=()=>{
        c.clearRect(0,0,W,H)
        c.drawImage(layer,0,0,W,H)
        render(c,elapsed%period,paused&&elapsed===0)
      }
      const resize=()=>{
        const scale=Math.min(2,Math.max(1,(devicePixelRatio||1)*this.clientWidth/W))
        canvas.width=layer.width=Math.round(W*scale)
        canvas.height=layer.height=Math.round(H*scale)
        for(const ctx of [backdrop,c]){
          ctx.setTransform(scale,0,0,scale,0,0)
          ctx.lineCap='round';ctx.lineJoin='round'
        }
        background(backdrop)
        draw()
      }
      const tick=now=>{
        if(last===null)last=now
        if(now-last>=1000/32){
          elapsed+=(now-last)/1000
          last=now
          draw()
        }
        frame=requestAnimationFrame(tick)
      }
      const sync=()=>{
        cancelAnimationFrame(frame)
        last=null
        play.textContent=paused?'▶  Play animation':'Ⅱ  Pause'
        if(!paused&&inView&&!document.hidden)frame=requestAnimationFrame(tick)
      }
      const preference=()=>{
        paused=motion.matches
        elapsed=0
        draw()
        sync()
      }
      play.onclick=()=>{paused=!paused;sync()}
      const observer=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync()})
      const sizes=new ResizeObserver(resize)
      observer.observe(this);sizes.observe(this)
      motion.addEventListener('change',preference)
      document.addEventListener('visibilitychange',sync)
      this.stop=()=>{
        cancelAnimationFrame(frame)
        observer.disconnect();sizes.disconnect()
        motion.removeEventListener('change',preference)
        document.removeEventListener('visibilitychange',sync)
      }
    }
    disconnectedCallback(){this.stop?.()}
  }
  customElements.define('ripple-core',RippleCore)
})()
