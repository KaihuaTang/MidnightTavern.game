// The film drives a loaded copy of MidnightTavern.html from outside. Camera
// values use the same surface projection as the in-game photo controls. The
// screen pass below only adds film titles, framing, transitions and subtitles.
export async function install({css,captions,letters,venues,FOLEY}){
 const a=window.midnight,doc=document
 const $=s=>doc.querySelector(s),all=s=>Array.from(doc.querySelectorAll(s))
 const el=(tag,cls,root)=>{
   const e=doc.createElement(tag)
   if(cls)e.className=cls
   if(root)root.appendChild(e)
   return e
 }
 const crest=$('.station-mark').outerHTML,stage=$('#stage')
 const cut=el('div','',doc.body)
 cut.id='festival-cut';cut.style.transform='scale('+a.v.s+')'
 el('style','',doc.head).textContent=css
 if(letters){
   const face=new FontFace('Festival','url(data:font/woff2;base64,'+letters+')',{weight:'900'})
   await face.load();doc.fonts.add(face)
 }
 await doc.fonts.ready
 const sat=x=>Math.max(0,Math.min(1,x)),mix=(x,y,k)=>x+(y-x)*k
 const smooth=(n,x=0,y=1)=>{const u=sat((n-x)/(y-x));return u*u*(3-2*u)}
 function track(points,t,glide=false){
   if(!points)return [t]
   if(t<=points[0][0])return points[0].slice(1)
   let i=points.findIndex(row=>row[0]>t)
   if(i<0)return points.at(-1).slice(1)
   const A=points[i-1],B=points[i],P=points[i-2],N=points[i+1]
   const dt=B[0]-A[0],u=sat((t-A[0])/dt)
   if(!glide)return A.slice(1).map((a,k)=>mix(a,B[k+1],u))
   return A.slice(1).map((a,k)=>{
     const j=k+1,b=B[j],d=b-a
     // Monotone Hermite spline. No ringing or reverse tracking at joins.
     const slope=(v,w)=>v*w<=0?0:2*v*w/(v+w)
     const m0=P?dt*slope((a-P[j])/(A[0]-P[0]),d/dt):d*.63
     const m1=N?dt*slope(d/dt,(N[j]-b)/(N[0]-B[0])):d*.63
     return a+(3-2*u)*u*u*d+u*(1-u)*((1-u)*m0-u*m1)
   })
 }
 const BASE=8
 let shot,sounds,globalT,progress,actions,armed,animationOrigin,eyeAt
 const addSound=(t,name,vol=1,pan=0,rate=1)=>{
    if(t<-.06||t>=shot.to-shot.from+.001)return
    sounds.push({t:Math.max(0,t)+shot.from,name,vol,pan,rate})
 }
 a.frameEnabled=false;a.prefs.quiet=false;a.prefs.shake=0
 a.sound.sound=(name,vol,pan,rate,delay=0)=>{if(armed&&shot.from+globalT<95.2){
    const d=shot.clock&&shot.mode==='shop'?toLocal(now(globalT)+delay):globalT+delay
    addSound(d,name,vol,pan,rate)
 }}
 a.foyer.foley.cue=(name,vol=1,pan=0)=>{
    const t=shot.from+globalT
    if(armed&&shot.mode==='home'&&t<95.28&&
       !sounds.some(c=>c.bank==='foyer'&&c.name===name&&t-c.t<FOLEY[name][2]))
       sounds.push({t,name,vol,pan,bank:'foyer'})
 }
 a.sound.playMusic=()=>{}
 const now=t=>track(shot.clock,t)[0]
 const toLocal=t=>!shot.clock?t:t>=shot.clock[0][1]&&t<=shot.clock.at(-1)[1]?track(shot.clock.map(([p,q])=>[q,p]),t)[0]:-100
 const updateAnimations=(t)=>{
    for(const animation of doc.getAnimations()){
       if(!animationOrigin.has(animation)){
          animationOrigin.set(animation,t);animation.pause()
       }
       animation.currentTime=Math.max(0,(t-animationOrigin.get(animation))*1000)
    }
 }
 const settle=async()=>{
   await Promise.all(all('img[src]').map(img=>img.decode().catch(()=>{if(!img.naturalWidth)throw Error('Artwork failed to decode '+img.dataset.src+' '+String(img.src).slice(0,80))})))
 }
 const get=(zone,i)=>a.slots.find(c=>c.zone===zone&&c.i===i)
 const localClock=t=>{
   globalT=t;a.clock=BASE+now(t)
 }
 const act=async([t,name,i])=>{
    localClock(t)
    if(a.table.active)a.table.tick()
    const p=a.g?.players[0]
    let ok=true
    if(name.startsWith('st-'))await a.act(name,String(i??''))
    else if(name==='select')await a.act(name,String(a.g.choices[i]))
    else if(name==='buy'||name==='play')ok=await a.table.playOrCast(get(name==='buy'?'shop':'hand',i))
    else if(name==='target'){
       const d=a.table.target
       if(!d||!d.allowed.includes(i))throw Error('Target lost')
       ok=await a.table.playOrCast(a.table.slot(d.uid),d.pos,i)
    }
    else if(name==='market-open')a.table.pick(true)
    else if(name==='close'){
       if(!p.frozen||!shot.closing?.some(n=>n.op==='crystal'))throw Error('Crystallize not triggered')
       a.table.motion.plan(a.slots,a.slots,shot.closing)
    }
    else if(name==='touch'){
       const {x,y}=a.world.stage.click,r=stage.getBoundingClientRect()
       a.table.hitStage({clientX:r.left+x*a.v.s,clientY:r.top+y*a.v.s})
    }else ok=await a.table.trade(name,i)
    if(ok===false)throw Error(shot.key+' could not '+name+' '+i)
    actions.push({t,name,i,hand:p?.hand.map(c=>c.uid),board:p?.board.map(c=>c.uid),gold:p?.gold,dialog:a.dialog})
    updateAnimations(t);await settle()
 }
 const normalize=()=>{stage.style.transform='scale('+a.v.s+')'}
 const freshHall=()=>{
   const f=a.foyer,d=f.deck
   f.release();f.prev=null;f.effect=null;f.tap=0;f.leave=null
   f.dismiss(true);f.deter=false
   f.since={armor:-5,rift:-5}
   for(const k in f.look)f.look[k]=0
   d.reset();d.pack=0;d.start=-20;d.page=0
   a.change('home')
   return f
 }
 const setup=async config=>{
    shot=config;armed=false;sounds=[];actions=[];progress=0;eyeAt=-1
    cut.replaceChildren();normalize()
    a.closeModal(true);a.gate.clear();a.combat.reset();a.table.reset();a.fx.clear();a.rig=null;a.showRank=null
    a.prefs.language=shot.lang||0;a.l=a.prefs.language;a.prefs.cam=shot.camMode??1
    a.clock=BASE;globalT=0;a.g=shot.g||null;a.choice=null;a.saved=false
    a.venuePick=shot.g?{number:shot.g.venue,manual:true,times:0}:null
    doc.body.dataset.plate=shot.plate?(shot.prop?'prop':'only'):''
    doc.body.dataset.mode=shot.mode;doc.body.dataset.key=shot.key;doc.body.dataset.clean=shot.clean?'on':''
    animationOrigin=new WeakMap()
    if(shot.mode==='story'){
       const s=a.story
       s.trip.reset();s.hand.clear();s.map=false
       s.trip.point(...shot.slate)
       await s.load(true)
       a.change('story')
       if(shot.hold)s.camera.origin-=shot.hold
    }else if(shot.mode==='gate'){
       a.change('shop');await a.board()
       armed=true;a.frameEnabled=true
       try{a.gate.launch()}finally{a.frameEnabled=false}
    }else if(shot.mode==='battle'||shot.mode==='cup'){
       await a.resumeFight()
       for(const cue of a.combat.dir.cues)if(shot.mode==='battle')addSound(toLocal(cue.time),cue.name,cue.vol,cue.pan,cue.rate)
       if(shot.mode==='cup'){
         armed=true;a.combat.skip()
         if(!$('.prize-cup canvas'))throw Error('Cup requires WebGL')
       }
    }else if(shot.mode==='shop'||shot.mode==='corner'){
       a.change('shop')
       armed=shot.mode==='shop'
       await a.board(!!shot.enter)
       if(shot.touch!=null)shot.events=[[shot.touch,'touch']]
    }else if(shot.mode==='draft'){
       a.change('draft');addSound(0,'open',.55)
    }else{
       freshHall()
    }
    if(['battle','cup','shop','corner'].includes(shot.mode)&&!a.world.real)throw Error('Missing WebGL')
    if(shot.mode==='home'&&!a.foyer.deck.real)throw Error('Title requires WebGL')
    updateAnimations(shot.hold?-shot.hold:shot.mode==='draft'?0:-.035)
    const events=shot.events||[]
    while(progress<events.length&&events[progress][0]<0)await act(events[progress++])
    armed=true;localClock(0)
    if(a.table.active)a.table.tick()
    updateAnimations(0)
    await settle()
    const input=shot.mode==='battle'||shot.mode==='cup'?a.combat.game.input:null
    return {seed:a.g?.seed,round:a.g?.round,venue:a.g?.venue,duel:input?.seed,first:a.g?.players[0]?.hero,gl:a.world?.real||a.foyer.deck.real,screen:a.place,dialog:a.dialog}
 }
 const drawHome=async t=>{
    const f=a.foyer
    if(!shot.eyes)return
    // Evolve the same springs for proof frames and final frames.
    const n=Math.round(t*30)
    while(eyeAt<n){
       ++eyeAt
       const step=eyeAt/30
       localClock(step)
       const [x,y]=track(shot.eyes,step,true)
       f.pointer=f.loc(x,y)
       f.hover(f.hit(x,y))
       const eye=f.deck.mode,cam=eye.cam
       const [aimX,aimY,zoom,z,trackX,trackY,roll]=track(shot.dolly,step,true)
       // Physically translate the lens. Rack the projection offset around the
       // chosen point at its depth so the objects in front pull away faster.
       cam.position.x=trackX;cam.position.y=trackY;cam.zoom=zoom;cam.rotation.z=roll
       const offX=zoom*((aimX-800)-trackX*1830/(1830-z))
       const offY=zoom*((aimY-450)+trackY*1830/(1830-z))
       cam.setViewOffset(1600,900,offX*Math.cos(roll)-offY*Math.sin(roll),offY*Math.cos(roll)+offX*Math.sin(roll),1600,900)
       cam.updateProjectionMatrix()
       // A sampled contact sheet skips intermediate rasterization only.
       const draw=eye.paint
       if(eyeAt<n)eye.paint=()=>{}
       try{
         for(const [at,part] of shot.gesture||[])if(eyeAt===Math.round(at*30))await f.trigger(part)
         f.draw(true)
       }finally{eye.paint=draw}
       const extraX=zoom*(800-aimX+trackX*(1830/(1830-z)-.72))
       const extraY=zoom*(450-aimY-trackY*(1830/(1830-z)-.72))
       f.vista.style.transform='rotate('+roll+'rad) translate('+extraX+'px,'+extraY+'px) scale('+(zoom*1.027)+')'
    }
 }
 const compose=(t)=>{
    if(shot.crop){
       const [zoom,x,y]=track(shot.crop,t,true)
       stage.style.transform='scale('+a.v.s+') translate('+(800*(1-zoom)+x)+'px,'+(450*(1-zoom)+y)+'px) scale('+zoom+')'
    }
    if(shot.mode==='draft')$('.draft-head').style.opacity=1-smooth(t,1.87,2.39)
    if(shot.select){
       const [i,on,off]=shot.select
       all('.reward').forEach((el,j)=>{
         const hot=i===j&&t>=on&&t<off+.042
         el.classList.toggle('film-hot',hot)
         const q=smooth(t,on,on+.176)*(1-.36*smooth(t,off-.051,off+.031))
         el.style.setProperty('--pull',hot?q:0)
         el.style.filter=j!==i&&t>=on&&t<=off?'brightness('+(1-.18*q)+')':''
       })
    }
 }
 const frame=async(t)=>{
   normalize()
   const events=shot.events||[]
   while(progress<events.length&&t+1e-7>=events[progress][0])await act(events[progress++])
   localClock(t)
   if(shot.cam){
      const [x,y,zoom,pitch,orbit,roll,z]=track(shot.cam,t,true)
      const push=(shot.kick||[]).reduce((n,k)=>n+(t<k?0:Math.exp(-12*(t-k))),0)
      a.rig={x,y,zoom:zoom*(1+.028*push),pitch,orbit,roll,z}
   }
   const active=a.dialog
   switch(shot.mode){
    case 'home':await drawHome(t);break
    case 'story':a.story.camera.step(a.clock,true);break
    case 'still':break
    case 'gate':a.table.tick();break
    case 'cup':a.combat.award.paint(t);break
    case 'battle':a.combat.draw(now(t),false);break
    case 'corner':
    case 'shop':{
       const over=(shot.hover||[]).find(([lo,hi])=>t>=lo&&t<hi)
       a.table.hover=over?get(over[2],over[3]):null
       if(a.table.target){
         const target=a.table.slot(shot.aim?.[2]||a.table.target.allowed[0])
         const h=a.table.slot(a.table.target.uid)
         const k=smooth(t,shot.aim?.[0]??2.79,shot.aim?.[1]??3.21)
         a.table.point={x:mix(h.x,target.x,k)+58*Math.sin(k*Math.PI),y:mix(h.y,target.y,k)}
       }
       a.table.tick()
       break
    }
   }
   a.weather.draw(a.clock,a.place,a.g?.venue,a.prefs.quiet)
   if(active!==a.dialog)await settle()
   compose(t);updateAnimations(t)
   graphics(t)
   const bounds=cut.getBoundingClientRect()
   for(const line of cut.querySelectorAll('.s-zh,.s-en,.credits>*,.reel-feature')){
      if(!+getComputedStyle(line).opacity)continue
      const where=line.getBoundingClientRect()
      if(where.left<bounds.left+bounds.width*.022||where.right>bounds.right-bounds.width*.022||where.bottom>bounds.bottom-18)
          throw Error('Text outside safe area in '+shot.key+' : '+line.textContent)
   }
   return {place:a.place,dialog:a.dialog,frame:a.place==='battle'?a.combat.pose.f.i:null,triangles:(shot.mode==='home'?a.foyer.deck.mode.gpu:a.world?.renderer)?.info.render.triangles}
 }


 const graphics=t=>{
   cut.replaceChildren()
   const T=shot.from+t,k=shot.key
   const layer=(name,alpha=1,transform='')=>{
      const node=el('div',name,cut)
      node.style.opacity=sat(alpha)
      if(transform)node.style.transform=transform
      return node
   }
   const pass=(name,alpha=1,transform='')=>layer('mat '+name,alpha,transform)
   pass('vignette',shot.mode==='corner'?.95:.61)
   pass('ink',.052)
   if(shot.open){
      const u=smooth(t,.1,.7)
      const h=layer('platform',u,'translate('+(u*83-92+t*8)+'px,'+((1-u)*51)+'px)')
      h.innerHTML='<small>'+crest+' NIGHT LINE &nbsp;<b> /// </b>&nbsp; 00:00</small><em>第 <i>79</i> 站</em><strong>STATION 79</strong>'
   }
   if(shot.brand){
      const end=k==='sign'
      const u=smooth(t,0,.41),drop=1-u
      const age=(end?Math.min(t,4):t)
      pass('final-glow',.92)
      const channel=layer('logo-note',u,'translate('+(drop*-171+age*3)+'px,'+(drop*25-3*age)+'px) scale('+(1+drop*.12+.008*age)+')')
      channel.innerHTML='<small>'+crest+' NIGHT LINE &nbsp; // &nbsp; 79</small><div><em>零时</em><em>酒馆</em></div><b>MIDNIGHT TAVERN<i></i></b>'
      if(end){
        const a=smooth(t,.46,.94)
        channel.insertAdjacentHTML('beforeend','<p class="reel-feature">中文 / ENGLISH <s></s> 离线畅玩 &nbsp; PLAY OFFLINE</p>')
        channel.lastChild.style.opacity=a;channel.lastChild.style.transform='translateY('+(22*(1-a))+'px)'
      }
   }
   if(shot.location){
      const u=smooth(t,0,.14)
      const card=layer('here',u,'translate('+(27*t-(1-u)*90)+'px,0)')
      const [zh,en,,,a,b,color]=venues[shot.venue]
      card.style.setProperty('--dye','#'+color)
      card.innerHTML='<small>TABLE &nbsp;0'+(shot.venue+1)+' &nbsp;/&nbsp; 06</small><em>'+zh+'</em><strong>'+en+'</strong>'
   }
   if(shot.dark){
      pass('cut-night')
      const lift=smooth(t,.05,.23)*(1-smooth(t,.72,.95))
      const gauge=layer('quiet',lift,'translate(-50%,-50%) scale('+(1.086-t*.136)+')')
      gauge.innerHTML='<i></i><span>0</span><span>0</span> &nbsp;: &nbsp;<span>0</span><span>0</span><i></i>'
      gauge.style.setProperty('--width',(39+158*Math.sin(t*3.14159))+'px')
   }
   if(['danger','final','copy'].includes(k)){
      const [z,en]=k==='danger'?['第 11 回合','TURN 11']:k==='final'?['第 16 回合','TURN 16']:['复制属性','COPY STATS']
      const n=layer('who',smooth(t,.03,.27)*(1-smooth(t,shot.to-shot.from-.38,shot.to-shot.from-.09)))
      n.innerHTML=z+' &nbsp; // &nbsp; '+en
   }
   const sub=captions.find(([from,to])=>T>=from&&T<to)
   if(sub){
      const [from,to,zh,en,style='']=sub
      const u=smooth(T,from,from+.097),opacity=u*(1-smooth(T,to-.114,to))
      const pair=layer('subs '+style,opacity,'translateY('+(11*(1-u))+'px)')
      pair.innerHTML='<div class="s-zh">'+zh+'</div><div class="s-en">'+en+'</div>'
   }
   if(T>=91.62){
      const p=smooth(T,91.62,91.89)
      const v=layer('credits',p,'translateY('+(11*(1-p))+'px)')
      v.innerHTML='<b>制作人 · 总设计　汤凯华 &nbsp; / &nbsp; Producer &amp; Lead Designer　Kaihua Tang &nbsp; • &nbsp; GPT-6.3-Astra &nbsp; • &nbsp; CC BY-SA 3.0</b>'+
       '<span>游戏实机录制 &nbsp; / &nbsp; Captured in game &nbsp; • &nbsp; Original score &nbsp;《登车那一刻》&nbsp; The Moment You Board</span>'+
       '<span>第 79 站与六位来客改编自《断环协议》及 SCP 基金会 &nbsp; / &nbsp; Adapted from RINGFALL and the SCP Wiki</span>'+
       '<small>The Administrator, SCP Wiki authors, Jerden, far2, Aelanna &amp; qntm &nbsp; • &nbsp; scp-wiki.wikidot.com &nbsp; • &nbsp; creativecommons.org/licenses/by-sa/3.0/</small>'
   }
   // Punched ticket swipes and very short optical flares alternate with cuts.
   for(const at of [3,8,11,13.5,16,18,22.5,25,27,31.5,35.5,39.5,42,44,47.5,50.5,52.5,55.5,60,64,66.5,69,76,84,87.5]){
      const dt=T-at
      if(Math.abs(dt)>.245)continue
      const swept=[3,11,13.5,18,22.5,25,42,47.5,60,66.5,69,87.5].includes(at)
      const v=1-smooth(Math.abs(dt),0,swept?.216:.221)
      if(swept){
         const s=[3,13.5,25,47.5,66.5].includes(at)?-1:1
         layer('cut-blade',v,'translateX('+(dt*9260*s)+'px) scaleX('+s+') skewX(-15deg)')
         pass('cut-spark',.19*v)
      }else{
         const intensity=at===84?.94:at===16?.76:at===55.5?.26:.33
         pass('cut-spark',v*intensity)
         layer('cut-flare',v*.87,'translate('+(dt*550)+'px,'+dt*193+'px) scale('+(1+dt*3.1)+')')
      }
   }
   for(const at of [5,21,30,32.5,34,38,45.5,58,61,62,62.5,63,63.5,71,72.5,74.5,78.5,81.5]){
      const dt=T-at
      if(Math.abs(dt)>.16)continue
      const v=1-smooth(Math.abs(dt),0,.145)
      layer('cut-flare',.81*v,'translate('+(dt*1920)+'px,'+dt*73+'px) rotate(-5deg) scale('+(1-dt*2.46)+')')
      pass('cut-spark',v*.18)
   }
   pass('black-bar')
   pass('cut-out',Math.max(1-smooth(T,0,.42),smooth(T,82.76,83)*(1-smooth(T,83,83.1)),smooth(T,95.61,95.97)))
 }
 window.studio={setup,frame,report:()=>({sounds,actions})}
}

