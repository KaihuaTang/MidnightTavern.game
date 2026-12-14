import {sites} from './stops/sites.js'
import * as T from 'three'
import {peek} from '../assets.js'
import {facets,pattern,glassRim,faultOrigin} from './impact/crystal.js'
import {face,shape,printKey,format,badgeH,CW,cardH} from './prints.js'
import {clamp} from '../logic/common.js'
import {finish,glintCanvas,sweep} from './gilt.js'

export function stageKey(venue,v,battle){
 return 'stages/'+venue+'-'+(v.narrow?'p':'w')+(battle?'c':'t')
}
export function standIn(l,battle){
 const [click,small]=sites(l)
 return {click,touch(){},props:{click:small,touch(){}},dispose(){}}
}
// Reproject three points surrounding the neutral pose. They define the local
// tangent plane used to draw the pre-lit tavern without a graphics driver.
function plane(w,x,y,z){
  const center=w.screen(x,y,z),dx=w.screen(x+3,y,z),dy=w.screen(x,y+3,z)
  return [(dx.x-center.x)/3,(dx.y-center.y)/3,(dy.x-center.x)/3,(dy.y-center.y)/3,center.x,center.y]
}
export function tableLayer(w){
 const {v,ctx:c,layout:l}=w,p=w.px
 c.setTransform(1,0,0,1,0,0)
 c.clearRect(0,0,c.canvas.width,c.canvas.height)
 c.setTransform(p,0,0,p,0,0)
 c.imageSmoothingQuality='high'
 const tex=w.plate||peek(stageKey(w.venue,v,w.combat))
 if(!tex)return
 const width=l.narrow?l.w:1600*l.k
 const height=l.narrow?l.h:900*l.k+(l.stageH-758*l.k)
 c.save()
 c.transform(...plane(w,l.cx,l.cy,0))
 c.drawImage(tex,-width*.5,-height*.5,width,height)
 c.restore()
}
const mat=new T.Matrix4(),rot=new T.Matrix4(),mvp=new T.Matrix4(),angle=new T.Euler()
const vertex=new T.Vector3()
function projected(x,y,z,v){
 const p=vertex.set(x,y,z).applyMatrix4(mvp)
 return {x:(p.x+1)*v.w/2,y:(1-p.y)*v.h/2}
}
function printMatrix(v,z){
 const p=projected(0,0,z,v),i=projected(3,0,z,v),j=projected(0,3,z,v)
 return [(i.x-p.x)/3,(i.y-p.y)/3,(j.x-p.x)/3,(j.y-p.y)/3,p.x,p.y]
}
const layer=new Map()
function panel(w,q,l){
 const key=printKey(q,l)
 let entry=w.prints.get(key)
 if(!entry){
   const type=format(q),H=type==='disc'?badgeH:cardH
   const front=face(q,l,1.57)
   if(!layer.has(type)){
     const shapePath=new Path2D(),p=shape(type)
     for(const [x,y] of p)shapePath.lineTo(x-150,y-H*.5)
     shapePath.closePath()
     layer.set(type,shapePath)
   }
   entry={front,type,path:layer.get(type),w:CW,h:H}
   if(w.prints.size>40)w.prints.delete(w.prints.keys().next().value)
   w.prints.set(key,entry)
 }
 return entry
}
// Reuse the physical crack pattern in the low-overhead canvas renderer.
// Only the travelling pressure front and lacquer highlights change per frame.
let plate
const patterns=[]
function drawGuard(c,q,h,t){
 const id=pattern(q)
 if(!patterns[id]){
   const poly=(path,pts)=>{
     pts.forEach(([x,y],i)=>path[i?'lineTo':'moveTo'](x,-y))
     path.closePath()
   }
   patterns[id]=new Path2D()
   for(const cell of facets(id))poly(patterns[id],cell)
   if(!plate){plate=new Path2D();poly(plate,glassRim)}
 }
 c.scale(1,h/badgeH)
 const ice=c.createLinearGradient(-128,-207,147,184)
 ice.addColorStop(0,'#60cfff')
 ice.addColorStop(.36+.14*Math.sin(t*1.8),'#efffff')
 ice.addColorStop(.64,'#62eaff')
 ice.addColorStop(1,'#94baff')
 c.fillStyle='#1a90fe0d';c.fill(plate)
 c.strokeStyle='#1057bfce';c.lineWidth=12;c.stroke(plate)
 c.strokeStyle=ice;c.lineWidth=4;c.stroke(plate)
 c.save();c.scale(.948,.96);c.lineWidth=2;c.stroke(plate);c.restore()
 if(q.brace>.22){
   c.clip(plate)
   c.beginPath()
   const [x,y]=faultOrigin(id)
   c.arc(x-21*(q.axis?.x||0),-y-21*(q.axis?.y||0),(q.brace-.22)*373,0,Math.PI*2)
   c.clip()
   c.strokeStyle='#2c8df5a1';c.lineWidth=6;c.stroke(patterns[id])
   c.strokeStyle='#dbffff';c.lineWidth=2.6;c.stroke(patterns[id])
 }
}
function draw(w,q,l,t){
 const {ctx:c,v,proj}=w
 const {x,y,z,rot:r=0,tilt=0,flip=0}=q
 const f=q.shatter?1-q.shatter:q.size??1
 if(f<.006)return
 const h=panel(w,q,l),p=proj.surface(x,y,z)
 const sx=q.w*p.r*(q.stretchX??1)/CW,sy=q.h*p.r*(q.stretchY??1)/(h.h*Math.cos(proj.angle-clamp(tilt,0,.3)))
 const side=q.zone==='battle'||q.zone==='board'?22:15
 const gold=q.c.gold
 const tint=q.selected||q.hot?'#ffb04d':q.ready?'#45e5ff':q.frozen?'#7eefff':q.c.k?.includes('T')?'#bce6ff':gold?'#ffcf63':null
 const shadow=w.screen(x+z*.1,y+z*.55,0)
 c.save()
 c.translate(shadow.x,shadow.y)
 c.rotate(-r+(w.cameraState?.roll||0)+(w.cameraState?.orbit||0))
 const zoom=w.cameraState?.zoom||1
 c.scale(q.w/CW*zoom*f*(q.stretchX??1),q.h/h.h*zoom*f*(q.stretchY??1))
 c.globalAlpha=.63-clamp((z-20)/370,0,.42)
 c.fillStyle='#020810';c.fill(h.path)
 c.restore()
 rot.makeRotationFromEuler(angle.set(tilt,flip+(q.shatter||0)*1.64,r,'ZXY'))
 mat.makeScale(f*sx,-f*sy,f*q.w*p.r/CW)
 mat.premultiply(rot).setPosition(p.x,p.y,p.z)
 mvp.multiplyMatrices(w.camera.matrixWorldInverse,mat).premultiply(w.camera.projectionMatrix)
 const front=printMatrix(v,0)
 const det=front[0]*front[3]-front[1]*front[2]
 if(Math.abs(det)<.0002)return
 const back=det<0
 c.save()
 c.transform(...printMatrix(v,back?0:-side))
 c.fillStyle=gold?'#a56b31':'#211d26';c.fill(h.path)
 c.strokeStyle=tint||'#9b764f'
 c.lineWidth=tint?17:3
 c.stroke(h.path)
 c.restore()
 c.save()
 c.transform(...(back?printMatrix(v,-side):front))
 if(tint){
   c.strokeStyle=tint;c.lineWidth=q.selected||q.ready?16:12;c.stroke(h.path)
   c.strokeStyle='#fff0bd';c.lineWidth=3;c.stroke(h.path)
 }
 c.clip(h.path)
 if(back)c.scale(-1,1)
 c.drawImage(back?w.backImage:h.front,-CW/2,-h.h/2,CW,h.h)
 if(q.dim){c.fillStyle='rgba(2,10,23,'+q.dim*.69+')';c.fillRect(-CW/2,-h.h/2,CW,h.h)}
 if(q.flash||q.frozen||gold||q.focus){
  c.globalCompositeOperation='lighter'
  if(q.flash){
    c.fillStyle='rgba(255,197,118,'+clamp(q.flash*.82,0,1)+')'
    c.fillRect(-CW/2,-h.h/2,CW,h.h)
  }
  if(q.frozen){
    const frost=c.createRadialGradient(0,0,89,0,0,212)
    frost.addColorStop(0,'#497dff0b');frost.addColorStop(1,'#37bfff78')
    c.fillStyle=frost;c.fillRect(-CW/2,-h.h/2,CW,h.h)
  }
  if(gold&&!back&&!q.shatter){
    const x=sweep(q,t)-CW*.5
    const beam=c.createLinearGradient(x-54,-28,x+54,28)
    for(const [p,col] of [[0,'#ffd84600'],[.18,'#ffefa331'],[.25,'#ffd2580b'],[.45,'#ffd87425'],[.5,'#fff8ca69'],[.56,'#ffe68733'],[1,'#ffd66100']])beam.addColorStop(p,col)
    c.fillStyle=beam;c.globalAlpha=1-(q.dim||0)
    c.fillRect(-CW/2,-h.h/2,CW,h.h-95)
  }else if(q.focus&&!gold){
    const x=(q.sheen??.7)*255-213
    const beam=c.createLinearGradient(x-76,-22,x+93,57)
    beam.addColorStop(0,'#fff0');beam.addColorStop(.5,'#ffecd638');beam.addColorStop(1,'#fff0')
    c.fillStyle=beam;c.fillRect(-CW/2,-h.h/2,CW,h.h)
  }
 }
 c.restore()
 const style=finish(q)
 if(style&&!back){
   c.save();c.transform(...front)
   glintCanvas(c,style,q,h.h,t)
   c.restore()
 }
 if(q.c.k?.includes('S')&&!back&&q.zone!=='hand'){
  c.save();c.transform(...front)
  drawGuard(c,q,h.h,t)
  c.restore()
 }
}
export function paintFast(w,t,slots,l){
 tableLayer(w)
 for(const q of slots.slice().sort((a,b)=>a.z-b.z||a.y-b.y))draw(w,q,l,t)
}

