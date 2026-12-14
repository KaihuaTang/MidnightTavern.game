// Loaded into a browser that has already opened the offline game. All acting,
// card rotations, combat effects and lights come from the shipped game JS.
export async function install({font,css,captions,credit,fps}){
 const a=window.midnight,f=a.foyer,$=s=>document.querySelector(s)
 const html=(node,type,cls='',txt='')=>{
    const e=document.createElement(type);e.className=cls;e.textContent=txt;node.append(e);return e
 }
 const face=new FontFace('Board','url(data:font/woff2;base64,'+font+')',{weight:'900'})
 await face.load();document.fonts.add(face)
 html(document.head,'style','',css)
 await document.fonts.ready
 const ad=html(document.body,'aside')
 ad.id='partners';ad.style.transform='scale('+a.v.s+')'
 const crest=$('.station-mark').outerHTML
 const clamp=x=>Math.min(1,Math.max(0,x))
 const smooth=(a,b,x)=>{const y=clamp((x-a)/(b-a));return y*y*(3-2*y)}
 const blend=(points,t,straight=false)=>{
   if(t<=points[0][0])return points[0].slice(1)
   const i=points.findIndex(q=>q[0]>t)
   if(i<0)return points.at(-1).slice(1)
   const [prev,l,r,next]=[points[i-2],points[i-1],points[i],points[i+1]]
   const s=r[0]-l[0],k=(t-l[0])/s
   const slope=(a,b)=>a*b>0?2*a*b/(a+b):0
   return l.slice(1).map((u,j)=>{
     const n=j+1,v=r[n],d=v-u
     if(straight)return u+k*d
     const m0=prev?s*slope((u-prev[n])/(l[0]-prev[0]),d/s):d*.81
     const m1=next?s*slope(d/s,(next[n]-v)/(next[0]-r[0])):d*.81
     return u+k*k*(3-2*k)*d+k*(1-k)*((1-k)*m0-k*m1)
   })
 }
 let shot,sounds,frame0,local,armed,flags,coilStart
 a.frameEnabled=false;a.prefs.quiet=false;a.prefs.shake=0
 a.sound.playMusic=()=>{}
 a.sound.sound=(name,vol=1,pan=0,rate=1,delay=0)=>{
   if(!armed)return
   sounds.push({t:shot.from+local+delay,name,vol,pan,rate})
 }
 // An offline recording has no AudioContext. Record the calls in picture
 // time and rebuild this bank from the original stereo synthesizer in post.
 f.foley.cue=(name,vol=1,pan=0)=>{
   if(armed)sounds.push({t:shot.from+local,name,vol,pan,bank:'foyer'})
 }
 async function start(s){
   armed=false;local=0;shot=s;sounds=[];flags={};frame0=-1;coilStart=null
   a.closeModal(true);a.gate.clear();a.combat.reset();a.table.reset();a.fx.clear();a.rig=null
   a.showRank=null;a.g=shot.g||null;a.clock=shot.base||8;a.saved=false
   if(shot.g){
     await a.resumeFight()
     if(!a.world.real)throw Error('Full 3D unavailable')
     const q=shot.clock.map(([x,y])=>[y,x])
     for(const sound of a.combat.dir.cues){
       if(sound.time<q[0][0]||sound.time>=q.at(-1)[0])continue
       const {name,vol,pan,rate}=sound
       sounds.push({t:shot.from+blend(q,sound.time,true)[0],name,vol,pan,rate})
     }
   }else{
     f.release();f.prev=null;f.effect=null;f.tap=0;f.leave=null
     f.dismiss(true);f.deter=false
     f.since={armor:-5,rift:-5}
     for(const key of Object.keys(f.look))f.look[key]=0
     f.deck.reset();f.deck.pack=0;f.deck.page=0;f.deck.start=-20
     a.change('home')
     if(!f.deck.real)throw Error('Missing WebGL foyer')
     const m=f.deck.mode
     m.cam.fov=2*Math.atan(800/1830)*180/Math.PI
     m.cam.position.set(0,0,1830)
     m.cam.rotation.z=0
     m.cam.updateProjectionMatrix()
     f.prev=null
   }
   for(const animation of document.getAnimations())animation.pause()
   await document.fonts.ready
   armed=true
   return {shot:shot.key,size:[a.v.w,a.v.h],stage:a.place,seed:a.g?.seed,round:a.g?.round,duel:shot.g?a.combat.game.input.seed:null,webgl:!!(shot.g?a.world.real:f.deck.real)}
 }
 async function foyer(frame){
   const m=f.deck.mode,cam=m.cam
   while(frame0<frame){
      const j=++frame0,t=local=j/fps
      a.clock=shot.base+(shot.retime?blend(shot.retime,t)[0]:t)
      const [x,y]=blend(shot.eyes,t),r=f.r
      f.pointer=f.loc(x*r.s+r.x,y*r.s+r.y)
      if(!f.deck.drag)f.hover(f.hit(x*r.s+r.x,y*r.s+r.y))
      if(shot.carry){
         const [down,up]=shot.carry
         if(j===Math.round(down*fps)){
            if(f.deck.bound||f.focus!=='card2')throw Error('Third card still held or out of reach')
            f.deck.grab(2,f.pointer)
         }
         if(f.deck.drag)f.deck.pull(f.pointer)
         if(j===Math.round(up*fps))f.deck.release()
      }
      const [ax,ay,zoom,z,dx,dy,roll]=blend(shot.lens,t)
      const ratio=1830/(1830-z)
      const ox=zoom*(ax-800-ratio*dx),oy=zoom*(ay-450+ratio*dy)
      cam.position.x=dx;cam.position.y=dy;cam.rotation.z=roll;cam.zoom=zoom
      const cs=Math.cos(roll),sn=Math.sin(roll)
      cam.setViewOffset(900,1600,ox*cs-oy*sn,oy*cs+ox*sn,900,1600)
      cam.updateProjectionMatrix()
      const keep=m.paint
      if(j!==frame)m.paint=()=>{}
      try{
        for(const [at,part] of (shot.hands||[]))if(j===Math.round(at*fps))await f.trigger(part)
        f.draw(true)
      }finally{m.paint=keep}
      const h=f.pose.host,c=f.pose.cat
      const stat=(key,v)=>{if(v>.67){flags[key]??=[j,j];flags[key][1]=j}}
      stat('visor',h.armor);stat('pilotBlink',h.blink);stat('catBlink',c.blink)
      const ticket=f.deck.cards[2],slot=ticket.slot
      if((shot.key==='tickets'||shot.carry)&&slot.c.id!==89)throw Error('Star Map Dragon is missing from the third slot')
      stat('flip',ticket.swing)
      stat('iris',c.open);stat('snare',f.deck.bound&&slot.grip>.91)
      stat('tug',c.pressure)
      stat('rescue',h.guard>.75&&h.armor>.73&&slot.guard>.62)
      stat('released',flags.rescue&&!f.deck.bound&&c.rift<.04)
      stat('carry',f.deck.drag?.moved&&slot.focus>.75&&slot.y<403)
      // On captured frames check the actual geometry. The first limb
      // should pass behind the card, return over the face and close a loop.
      if(j===frame&&m.cat.arms.node.visible){
         const arms=m.cat.arms.arms
         const loop=arms[0].path
         stat('arms',arms.length===8&&arms.every(arm=>arm.live))
         const shown=p=>{
            const {x,y}=p.w.clone().project(cam)
            return Math.abs(x)<.98&&Math.abs(y)<.76
         }
         const around=slot.grip>.98&&loop.some(p=>p.z<slot.z-25&&p.x<slot.x)&&
           loop.some(p=>p.x<slot.x-.54*slot.w)&&loop.at(-1).z>slot.z+15&&
           loop.at(-1).y<slot.y-.22*slot.h
         // Count the longest uninterrupted view. A frame with the tip
         // off camera ends the run, even if it returns on the next beat.
         if(around&&loop.every(shown)){
            coilStart??=j
            if(!flags.coil||j-coilStart>flags.coil[1]-flags.coil[0])flags.coil=[coilStart,j]
         }else coilStart=null
      }else if(j===frame)coilStart=null
      f.vista.style.transform='translate3d('+((1314-ax)*.61+dx*.32)+'px,'+((403-ay)*.42-dy*.33)+'px,0) rotate('+roll*.58+'rad) scale('+(1+.115*zoom)+')'
   }
 }
 function battle(frame){
    const t=local=frame/fps
    const time=blend(shot.clock,t,true)[0]
    const [x,y,zoom,pitch,orbit,roll,z]=blend(shot.cam,t)
    const impulse=t<shot.hit?0:Math.exp(-13*(t-shot.hit))
    a.rig={x,y,zoom:zoom*(1+.031*impulse),pitch,orbit,roll,z}
    a.clock=8+time
    a.combat.draw(time,false)
    flags.clash=a.combat.pose.f.i
 }
 async function sample(frame){
   if(shot.g)battle(frame)
   else await foyer(frame)
   a.weather.draw(a.clock,a.place,a.g?.venue||0,false)
   type(shot.from+frame/fps)
   return {t:local,triangles:(shot.g?a.world.renderer:f.deck.mode.gpu).info.render.triangles}
 }
 window.partners={sample,start,report:()=>({sounds,flags})}

 function type(t){
   ad.replaceChildren()
   const node=(name,o=1,transform='',content='')=>{
     const e=html(ad,'div',name)
     if(o!==1)e.style.opacity=o
     if(transform)e.style.transform=transform
     if(content)e.innerHTML=content
     return e
   }
   const show=(start,stop,fade=.15)=>smooth(start,start+fade,t)*(1-smooth(stop-fade,stop,t))
   node('shade')
   const logo=node('company',1-smooth(21.6,22,t))
   logo.innerHTML=crest+'<span>NIGHT LINE<small>STATION 79</small></span>'
   const dial=html(logo,'div','serial')
   const count=shot.key==='hands'&&f.deck.mode.cat.arms.node.visible&&f.deck.mode.cat.arms.arms.filter(arm=>arm.live).length
   if(count){
      dial.innerHTML='<i></i>'+String(count).padStart(2,'0')+'<small>触手 / ARMS</small>'
   }else dial.innerHTML='<i></i> 00<span>:</span>00'
   for(const [lo,hi,zh,en] of captions){
      const alpha=show(lo,hi,.112)
      if(!alpha)continue
      const cap=node('caption',alpha,'translateY('+(16*(1-alpha))+'px)')
      html(cap,'b','ch',zh);html(cap,'small','sub',en)
   }
   const cards=[
    [.07,1.91,'夜班搭档','NIGHT PARTNERS','top',''],
    [2.51,5.72,'绢羽','KINU','left','01   /   SIGNALS'],
    [8.29,10.58,'橘猫店长','BOSS CAT','left','02   /   SERVICE'],
    [16.07,17.78,'焰尾','FIRETRAIL','brief',''],
    [18.11,19.85,'破盾','SHATTER','brief','']
   ]
   for(const [lo,hi,zh,en,mode,role] of cards){
     const alpha=show(lo,hi,.217)
     if(!alpha)continue
     const item=node('tag '+mode,alpha,'translateX('+(-51*(1-alpha))+'px)')
     if(role)html(item,'small','role',role)
     html(item,'b','name',en)
     if(zh)html(item,'span','hanzi',zh)
   }
   if(t>21.91){
     const p=smooth(21.917,22.136,t)
     const scale=1+.51*(1-p)-.032*Math.sin((t-22)*13)*Math.exp(-4*Math.max(0,t-22))
     const mark=node('title',p,'scale('+scale+')')
     mark.innerHTML='<i></i><div>零时<b>酒馆</b></div><span>MIDNIGHT TAVERN</span>'
     const line=node('legal',smooth(22.085,22.32,t),'','<b><strong>'+credit.zh+'</strong> &nbsp; / &nbsp; '+credit.en+'</b>制作实现　GPT-6.3-Astra　/　Code, art &amp; sound<br>CC BY-SA 3.0 &nbsp; • &nbsp; RINGFALL & SCP WIKI<br>scp-wiki.wikidot.com &nbsp; / &nbsp; creativecommons.org/licenses/by-sa/3.0')
     if(t>22.32&&t<23.72){
        const artist=line.querySelector('b')
        if(artist.scrollWidth>artist.clientWidth)throw Error('Artist credit clipped')
        flags.credit=credit.zh
     }
   }
   for(const moment of [2,4,6,8,12,14,16,16.43,18,18.5,20,22]){
     const dt=t-moment
     if(Math.abs(dt)>.205)continue
     const q=1-smooth(0,.194,Math.abs(dt))
     if([6,8,20].includes(moment)){
       node('wiper',q,'translateX('+(dt*5100*(moment===8?-1:1))+'px) skew(-23deg)')
     }
     node('flash',q*([18,16,22].includes(moment)?.61:moment===4?.12:.16))
     node('glint',q*([2,4,12,14].includes(moment)?.34:.89),'translate('+(dt*1200)+'px,'+(dt*390)+'px) rotate(-12deg)')
   }
   node('cut',Math.max(1-smooth(0,.19,t),smooth(23.72,23.986,t)))
   const r=ad.getBoundingClientRect()
   for(const e of ad.querySelectorAll('.ch,.sub,.title,.legal,.legal b,.hanzi,.name')){
     if(+getComputedStyle(e.parentElement).opacity<.97)continue
     const b=e.getBoundingClientRect()
     if(e.className==='title'&&t<22.2)continue
     if(b.left<r.width*.023||b.right>r.right-r.width*.023||b.bottom>r.height*.974)
        throw Error('Unsafe title '+e.textContent+' '+JSON.stringify(b))
   }
 }
}

