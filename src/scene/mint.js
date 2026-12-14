import * as T from 'three'
import {CW,badgeH,cardH,shape,path,flat,face,printKey} from './prints.js'

import {cutShell,glassKit,loadGlass,pattern} from './impact/crystal.js'
import {placeCard} from './impact/flight.js'
import {Charms} from './charms.js'
import {clamp,def} from '../logic/common.js'
import {Ceiling,finishUniforms,materialType,laminate} from './rays.js'
import {finish,glintMaterial,makeGlints,sweep} from './gilt.js'

function outline(arr,h){
 const s=new T.Shape()
 arr.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x-CW/2,h/2-y))
 s.closePath()
 return s
}
function geoLabel(arr,h){
 const s=outline(arr,h)
 const mesh=new T.ShapeGeometry(s)
 const v=mesh.getAttribute('position'),uv=mesh.getAttribute('uv')
 for(let i=0;i<v.count;i++)uv.setXY(i,v.getX(i)/CW+.5,v.getY(i)/h+.5)
 return mesh
}
function slab(pts,h,d,z,bevel=3){
 const geo=new T.ExtrudeGeometry(outline(pts,h),{depth:d,bevelEnabled:bevel>0,bevelSegments:3,bevelSize:bevel,bevelThickness:bevel,steps:1,curveSegments:12})
 geo.translate(0,0,z)
 return geo
}
function geometry(type){
 const h=type==='disc'?badgeH:cardH,P=shape(type),d=type==='disc'?23:14
 const edge=flat(P,1,h),base=flat(P,2.5,h)
 const band=slab(edge,h,1.9,-d*.69,1.1)
 const body=slab(base,h,d-6,-d+3,2.7)
 const top=geoLabel(P,h)
 const rim=slab(flat(P,-2,h),h,2,-6,2)
 const guard=slab(flat(P,-11,h),h,6,-14,4)
 const back=geoLabel(P,h)
 back.rotateY(Math.PI);back.translate(0,0,-d-.4)
 const shadow=makeMask(P,h)
 return {h,d,body,band,top,rim,guard,back,shadow}
}
function makeMask(P,h){
 const w=512,margin=60,S=300+margin*2
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=Math.round(w*(h+margin*2)/S)
 const g=canvas.getContext('2d')
 g.scale(w/S,w/S);g.translate(margin,margin)
 // Several offset penumbrae keep the edge of a lifted piece soft.
 g.shadowColor='#fff';g.shadowBlur=28;g.fillStyle='#fff'
 path(g,P);g.fill();g.fill()
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 return map
}
function relief(color,gloss=.3,spec=0xfee6cb){
 return new T.MeshPhongMaterial({color,shininess:25+gloss*65,specular:spec})
}
export function lightPrint(img){
 const tex=new T.CanvasTexture(img)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
export class Mint{
 constructor(density=1.5){
  this.density=density
  this.casts=new Map()
  this.cache=new Map()
  this.atom=new T.PlaneGeometry(1,1)
  this.phase={value:0}
  this.ceiling=new Ceiling()
  this.charms=new Charms()
  this.shells=[]

  this.alloy={
   normal:relief(0x232a2e,.69,0xb6c2c2),magic:relief(0x533d70),bronze:relief(0x817c73,.68,0xb1afa3),
   gold:relief(0xe39b24,.73),inlay:relief(0xf5cf7e,.86),taunt:relief(0x87c7dd,.7),
   hot:relief(0xff4932,.48),ready:relief(0x3dc8ed,.38),ice:relief(0x78f2ff,.84)
  }
  this.reverseKit=finishUniforms(this.phase,this.ceiling,cardH)
  this.reverseKit.roughCoat.value=.32
  this.reverse=laminate(this.reverseKit,true)
 }
 back(image){
  if(this.reverse.map?.image===image)return
  this.reverse.map?.dispose()
  this.reverse.map=lightPrint(image)
  this.reverse.needsUpdate=true
 }
 shell(id=0){return this.shells[id]??=cutShell(id)}
 geo(type){
   if(!this.casts.has(type))this.casts.set(type,geometry(type))
   return this.casts.get(type)
 }
 art(key,slot,l){
    if(!this.cache.has(key))this.cache.set(key,lightPrint(face(slot,l,this.density)))
    const item=this.cache.get(key)
    this.cache.delete(key);this.cache.set(key,item)
    return item
 }
 clear(keep=new Set()){
   const limit=keep.size?40:0
   for(const [k,tex] of this.cache){
    if(this.cache.size<=limit)break
    if(keep.has(k))continue
    tex.dispose();this.cache.delete(k)
   }
 }
 newPiece(type,scene){
   const root=new T.Group(),geo=this.geo(type)
   const add=(g,m)=>{const mesh=new T.Mesh(g,m);root.add(mesh);return mesh}
   const mat=this.alloy
   const shMat=new T.MeshBasicMaterial({map:geo.shadow,color:0x030407,transparent:true,opacity:.58,depthWrite:false})
   const shade=new T.Mesh(this.atom,shMat)
   const base=add(geo.body,mat.normal)
   const band=add(geo.band,mat.bronze)
   const rim=add(geo.rim,mat.bronze)
   const guard=add(geo.guard,mat.taunt)
   const back=add(geo.back,this.reverse)
   const uniforms=finishUniforms(this.phase,this.ceiling,geo.h)
   const front=add(geo.top,laminate(uniforms))
   const dome=add(this.shell().geo,glassKit(this.phase,this.ceiling))
   dome.scale.y=geo.h/badgeH
   root.rotation.order='ZXY'
   scene.add(shade,root)
   return {type,geo,root,base,band,rim,front,guard,shade,dome,back,uniforms,key:''}
 }
 set(piece,slot,l,proj,t){
   const {root,geo,base,band,rim,front,guard,shade,dome,uniforms}=piece
   const key=printKey(slot,l),card=slot.c
   if(key!==piece.key){
     front.material.map=this.art(key,slot,l)
     if(!piece.key)front.material.needsUpdate=true
     materialType(uniforms,card.kind==='s'?13:def(card).tribe,card.gold)
     piece.key=key
   }
   const accent=this.alloy
   base.material=card.gold?accent.gold:card.kind==='s'?accent.magic:accent.normal
   band.material=card.gold?accent.inlay:accent.bronze
   const glow=slot.selected||slot.hot
   const guardOn=card.k?.includes('T')
   rim.material=slot.frozen?accent.ice:glow?accent.hot:card.gold?accent.inlay:card.kind==='s'?accent.magic:accent.bronze
   guard.visible=!!(guardOn||glow||slot.frozen||slot.focus||slot.ready)
   guard.material=glow?accent.hot:slot.frozen?accent.ice:slot.ready?accent.ready:guardOn?accent.taunt:accent.inlay
   uniforms.focus.value=slot.focus||0
   uniforms.hit.value=slot.flash||0
   uniforms.chill.value=slot.frozen?1:0
   uniforms.dimmer.value=slot.dim||0
   const style=finish(slot)
   if(style){
     if(card.gold)uniforms.sweep.value=sweep(slot,t)
     piece.glints??=makeGlints(piece,this.glintMaterial??=glintMaterial())
     piece.glints.draw(style,slot,t)
   }else if(piece.glints)piece.glints.mesh.visible=false
   this.charms.decorate(piece,slot,t)
   dome.visible=!!card.k?.includes('S')&&slot.zone!=='hand'
   placeCard(root,slot,geo.h,proj)
   if(dome.visible){
      const id=pattern(slot)
      dome.geometry=this.shell(id).geo
      loadGlass(dome,slot,root,id)
   }
   const {position:pos,scale}=root,z=slot.z,factor=slot.size??1
   shade.rotation.z=slot.rot||0
   const near=z*.47
   shade.position.set(pos.x+near,pos.y-near*.63,2.1)
   const blur=1+Math.max(0,z-32)*.0017
   shade.scale.set(420*scale.x*blur,(geo.h+120)*scale.y*blur,1)
   shade.material.opacity=this.ceiling.uniforms.traceVarnish.value
     ?.72*Math.exp(-.034*Math.max(0,z-20)):.94-clamp((z-20)/330,0,.52)
   root.visible=shade.visible=factor>.01
 }
 release(p){
    p.shade.removeFromParent();p.root.removeFromParent()
    p.glints?.mesh.geometry.dispose()
    p.dome?.material.dispose();p.shade.material.dispose();p.front.material.dispose()
 }
 dispose(){
  for(const geo of this.casts.values())for(const o of Object.values(geo))o?.dispose?.()
  for(const cut of this.shells)cut?.geo.dispose()
  this.charms.dispose();this.atom.dispose()
  this.glintMaterial?.map.dispose();this.glintMaterial?.dispose()
  this.reverse.map?.dispose();this.reverse.dispose()
  for(const o of Object.values(this.alloy))o.dispose()
  this.clear()
 }
}

