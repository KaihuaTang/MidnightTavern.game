// A single small sheet of lights. Sample in the print's own coordinates so
// a spark follows the bevel through a deal, a lift or a replay camera orbit.
import * as T from 'three'
import {CW,cardH,shape,flat} from './prints.js'

const ice=0,fire=1,prism=2,flame=3,blueStar=4,goldStar=5,blueDust=6,goldDust=7
const cell=128,limit=88,turn=Math.PI*2
const cycle=x=>x-Math.floor(x)
let sheet
function lights(){
 if(sheet)return sheet
 sheet=document.createElement('canvas')
 sheet.width=4*cell;sheet.height=2*cell
 const c=sheet.getContext('2d')
 const fill=(gradient,...stops)=>{
   for(const [p,col] of stops)gradient.addColorStop(p,col)
   c.fillStyle=gradient
   c.fillRect(-1,-1,2,2)
 }
 for(let i=0;i<8;i++){
   c.save()
   c.translate((i%4+.5)*cell,(Math.floor(i/4)+.5)*cell)
   c.scale(i===fire?64:62,62)
   c.beginPath();c.rect(-1,-1,2,2);c.clip()
   const cool=i===ice||i===blueStar||i===blueDust
   const tone=cool?'#2eccff':'#ff980b'
   if(i===ice||i===fire){
     const edge=c.createLinearGradient(0,-1,0,1)
     for(const s of [-1,1]){
       for(const [p,col] of [[.5,tone+'00'],[.24,tone+'41'],[.14,cool?'#052840ed':'#ff8d0db2'],[.09,tone+'dc'],[.047,cool?'#68edff':'#ffdd4d']])edge.addColorStop(.5+p*s,col)
     }
     fill(edge,[.5,'#ffffed'])
   }else if(i===prism){
     fill(c.createLinearGradient(0,-1,0,1),[0,'#5600ff00'],[.27,'#c154ffb9'],[.38,'#ff4876'],[.48,'#ffe975'],[.52,'#fffffe'],[.63,'#7cfff8'],[.77,'#3584ff82'],[1,'#1410ff00'])
     c.globalCompositeOperation='destination-in'
     fill(c.createLinearGradient(-1,0,1,0),[0,'#fff0'],[.82,'#ffff'],[1,'#fff0'])
   }else if(i===flame){
     fill(c.createRadialGradient(0,.24,0,0,.24,.76),[0,'#fff897'],[.22,'#ffcc3cea'],[.55,'#ff620578'],[1,'#ff380000'])
     c.beginPath()
     c.moveTo(0,.68)
     c.bezierCurveTo(-.73,.28,-.03,-.12,.08,-.99)
     c.bezierCurveTo(.41,-.36,.12,-.02,.41,-.28)
     c.quadraticCurveTo(.46,.61,0,.68)
     c.fillStyle='#ffce398d';c.fill()
   }else{
     const star=i===blueStar||i===goldStar
     fill(c.createRadialGradient(0,0,0,0,0,1),[0,'#ffffef'],[.13,cool?'#bffaff':'#ffed8d'],[.31,tone+'98'],[.55,tone+'39'],[1,tone+'00'])
     c.beginPath();c.moveTo(0,star?-1:-.41)
     for(let j=0;j<4;j++){
       if(star)c.bezierCurveTo(.092,-.095,.095,-.092,1,0)
       else c.lineTo(.41,0)
       c.rotate(Math.PI*.5)
     }
     c.fillStyle='#fffffe';c.fill()
   }
   c.restore()
 }
 return sheet
}

// Unroll the octagonal edge once. Clip the moving colours to each segment
// as they round a corner. The head follows exactly the same path.
function rim(type,h){
 const pts=flat(shape(type),-3,h)
 let length=0
 const sides=pts.map(([x,y],i)=>{
   const [X,Y]=pts[(i+1)%pts.length],dx=X-x,dy=Y-y
   const w=Math.hypot(dx,dy),at=length
   length+=w
   return {x,y,w,at,dx:dx/w,dy:dy/w,angle:Math.atan2(dy,dx)}
 })
 return {sides,length}
}
const holder=rim('card',cardH)
function signals(put,t,strong){
 const {sides,length}=holder
 const pulse=.89+.1*Math.sin(4*t)
 for(const s of sides){
   const n=strong?1:Math.max(1,Math.round(s.w/68))
   for(let i=0;i<n;i++){
     const d=(i+.5)*s.w/n
     const alpha=strong?pulse:.85+.15*Math.sin((s.at+d)*turn*4/length-4*t)
     const width=strong||n===1?s.w+2:s.w*.71/n
     put(strong?fire:ice,s.x+d*s.dx,s.y+d*s.dy,width,strong?52:35,s.angle,alpha)
   }
 }
 const count=strong?3:2
 for(let i=0;i<count;i++){
   const head=cycle(t*(strong?.38:.19)+i/count)*length
   for(const s of sides){
     const a=head-s.at
     if(strong){
       const end=a<0?a+length:a
       const left=Math.max(0,end-172),right=Math.min(s.w,end)
       if(right>left){
         const d=(left+right)*.5
         put(prism,s.x+d*s.dx,s.y+d*s.dy,right-left,42,s.angle,.97,2,1-(end-left)/172,1-(end-right)/172)
       }
     }
     if(a>=0&&a<s.w){
       const r=(strong?73:44)*(1+.2*Math.sin(t*7+i*4))
       put(strong?goldStar:blueStar,s.x+a*s.dx,s.y+a*s.dy,r,r*1.18,t*1.6,1,5)
     }
   }
 }
}

// There is no particle history. Only the card serial and the scene clock
// determine position, size and phase, including after a backwards seek.
export function finish(slot){
 if(slot.shatter||slot.zone==='show'||slot.c.kind!=='u')return ''
 if(slot.c.gold)return 'gold'
 if(slot.zone==='shop'&&slot.matches)return slot.matches>=2?'triple':'pair'
 return ''
}
function clock(slot,t){
 return (slot.still?3.4:t)+cycle(slot.c.uid*.618033989)*4
}
export function sweep(slot,t){
 return (slot.polish??cycle(clock(slot,t)*.34))*970-200
}
export function scatter(put,style,slot,h,time){
 const t=clock(slot,time),gold=style==='gold',hot=style==='triple',cool=style==='pair'
 if(!gold)signals(put,t,hot)
 // A few flakes lift off the sides. Flames stay close to the rails, even
 // on a seven-card shelf. Keep clear of the text and both stat medallions.
 const count=hot?44:cool?12:17
 for(let i=0;i<count;i++){
   const sign=i%2?1:-1,r=cycle(i*.754877666+.34)
   const u=cycle(t*(hot?1.1:cool?.64:.82)*(.77+.51*r)+i*.41421356)
   const power=Math.sin(Math.PI*u)
   const top=i%5===1
   const x=top?12+276*r:150+sign*((gold?133:151)+(hot?10:7)*Math.sin(i+u*4))
   const y=top?6-u*(23+r*32):26+cycle(i*.618034)*(h-26)-u*(55+r*64)
   const radius=(hot?18:cool?14:13)*(.75+power*.36)*(.6+r)
   if(hot&&i%3===0)put(flame,x,y,radius*1.38,radius*(2.9+r),.38*Math.cos(t*4+i),power*.92,3)
   put(cool?blueDust:goldDust,x,y,radius,radius*1.31,.12*Math.sin(i),power,3+r*10)
 }
 if(!gold)return
 const burst=Math.sin(Math.PI*(slot.polish??0))
 // Stagger broad glints at the metal fittings and smaller points on the
 // foil picture. Keep the brightest ones away from the eyes and numbers.
 for(let i=0;i<12;i++){
   const pulse=Math.max(0,Math.cos(turn*(t*.61+i*5/12)))**3
   const k=pulse+burst*.33
   if(k<.025)continue
   const x=i<8?(i%2?288:12):38+cycle(i*.383)*224
   const y=i<8?49+cycle(i*.371)*(h-155):i<10?16:h-108
   const r=(i<8?79:56)*Math.sqrt(k)
   put(goldStar,x,y,r,r*1.17,.35*Math.sin(t*3.2+i),Math.min(k*1.9,1),5)
 }
}

// One draw per decorated card, with all the sprites batched on its front.
// No texture uploads or geometry allocations during animation.
export function glintMaterial(){
 const map=new T.CanvasTexture(lights())
 map.colorSpace=T.SRGBColorSpace
 map.minFilter=T.LinearFilter;map.generateMipmaps=false
 return new T.MeshBasicMaterial({map,vertexColors:true,transparent:true,depthWrite:false})
}
export function makeGlints(piece,material){
 const geo=new T.BufferGeometry(),index=[]
 const field=(name,n)=>{
   const attr=new T.BufferAttribute(new Float32Array(limit*4*n),n)
   attr.setUsage(T.DynamicDrawUsage)
   geo.setAttribute(name,attr)
   return attr
 }
 const pos=field('position',3),uv=field('uv',2),color=field('color',4)
 for(let i=0;i<limit*4;i+=4)index.push(i,i+2,i+1,i,i+3,i+2)
 geo.setIndex(index)
 const mesh=new T.Mesh(geo,material)
 mesh.frustumCulled=false
 piece.root.add(mesh)
 const h=piece.geo.h
 let n=0,light=1
 const put=(id,x,y,w,height,a,alpha,z=1.5,lo=0,hi=1)=>{
   const c=Math.cos(a),s=Math.sin(a)
   for(let i=0;i<4;i++){
     const u=i===1||i===2?1:0,v=i>=2?1:0
     const dx=(u-.5)*w,dy=(v-.5)*height
     pos.setXYZ(n,x-CW/2+c*dx-s*dy,h/2-y-s*dx-c*dy,z)
     uv.setXY(n,(id%4+(u?hi:lo))*.25,1-(Math.floor(id/4)+v)*.5)
     color.setXYZW(n++,1,1,1,alpha*light)
   }
 }
 let lastTime,lastStyle,lastDim,lastPolish
 function draw(style,slot,t){
   const phase=clock(slot,t)
   mesh.visible=true
   if(lastTime===phase&&lastStyle===style&&lastDim===slot.dim&&lastPolish===slot.polish)return
   lastTime=phase;lastStyle=style;lastDim=slot.dim;lastPolish=slot.polish
   n=0;light=1-(slot.dim||0)
   scatter(put,style,slot,h,t)
   geo.setDrawRange(0,n*1.5)
   for(const a of [pos,uv,color]){
     a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true
   }
 }
 return {mesh,draw}
}
export function glintCanvas(c,style,slot,h,t){
 const image=lights()
 c.translate(-CW*.5,-h*.5)
 // Match the bilinear sampling of the GPU. High-quality downsampling is
 // reserved for the large prints, never the dozens of pinpoints per card.
 c.imageSmoothingQuality='low'
 const m=c.getTransform(),dust=new Path2D()
 scatter((id,x,y,w,height,a,alpha,z,lo=0,hi=1)=>{
   // On the Light renderer, batch the smallest diamonds into one path.
   if(id===blueDust||id===goldDust){
     const r=w*.254*Math.sqrt(alpha)
     dust.moveTo(x-r,y);dust.lineTo(x,y-r*1.42);dust.lineTo(x+r,y);dust.lineTo(x,y+r*1.42);dust.closePath()
     return
   }
   const cs=Math.cos(a),sn=Math.sin(a)
   c.setTransform(m.a*cs+m.c*sn,m.b*cs+m.d*sn,m.c*cs-m.a*sn,m.d*cs-m.b*sn,m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f)
   c.globalAlpha=alpha*(1-(slot.dim||0))
   c.drawImage(image,(id%4+lo)*cell,Math.floor(id/4)*cell,(hi-lo)*cell,cell,-w*.5,-height*.5,w,height)
 },style,slot,h,t)
 c.setTransform(m)
 c.globalAlpha=1-(slot.dim||0)
 c.fillStyle=style==='pair'?'#cbfcff':'#fff7bb';c.fill(dust)
}
