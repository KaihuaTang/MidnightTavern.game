import * as T from 'three'
import {preload,peek,artKey,backKey} from '../assets.js'
import {paintFast,standIn,stageKey} from './lite.js'
import {Matter} from './matter.js'
import {BrokenCard} from './debris.js'
import {Mint} from './mint.js'
import {format,face,printKey} from './prints.js'
import {makeStage} from './stage.js'
import {projection,layout} from './layout.js'

const key=c=>artKey(c.kind,c.id)
export function keysOf(cards){
 const ids=new Set()
 for(const c of cards)if(c)ids.add(key(c))
 return [...ids]
}
export class World{
 constructor(host,compat=false){
  this.host=host;this.real=false;this.pieces=new Map();this.fractures=new Map()
  if(!compat){
   try{
    const canvas=document.createElement('canvas')
    const opts={canvas,antialias:true,alpha:true,powerPreference:'high-performance',premultipliedAlpha:true,preserveDrawingBuffer:true}
    const context=canvas.getContext('webgl2',opts)
    if(context){
      this.renderer=new T.WebGLRenderer({...opts,context})
      this.renderer.setClearColor(0x000000,0)
      this.renderer.outputColorSpace=T.SRGBColorSpace
      this.renderer.sortObjects=true
      this.camera=new T.PerspectiveCamera(32,1,8,8000)
      this.camera.up.set(0,0,1)
      this.scene=new T.Scene()
      this.matter=new Matter(this.scene)
      const fill=new T.HemisphereLight(0xfff7ee,0x4b346f,1.55)
      fill.position.set(0,0,1)
      const key=new T.DirectionalLight(0xffe1b2,2.05)
      key.position.set(-440,-541,988)
      const rim=new T.DirectionalLight(0x99d9ff,1.25)
      rim.position.set(500,650,360)
      this.flash=new T.PointLight(0xff9032,0,540,2)
      this.scene.add(fill,key,rim,this.flash)
      this.canvas=canvas
      this.real=true
      canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=true})
      canvas.addEventListener('webglcontextrestored',()=>{this.lost=false})
    }
   }catch(err){console.warn('WebGL unavailable',err.message)}
  }
  if(!this.real){
   this.canvas=document.createElement('canvas')
   this.ctx=this.canvas.getContext('2d')
   this.prints=new Map()
  }
  if(!this.real){this.camera=new T.PerspectiveCamera(32,1,8,8000);this.camera.up.set(0,0,1)}
  this.host.replaceChildren(this.canvas)
 }
 resize(v,quality=1){
   this.v=v
   const px=Math.max(.45,Math.min(2.3,v.s*devicePixelRatio))*(quality===0?.9:1)
   this.px=px
   const w=Math.round(v.w*px),h=Math.round(v.h*px)
   if(this.canvas.width!==w||this.canvas.height!==h){
    if(this.real)this.renderer.setSize(w,h,false)
    else{this.canvas.width=w;this.canvas.height=h}
   }
   this.key=''
 }
 async ready(v,venue,combat,cards,quality=1){
   const ticket=this.loading={}
   const list=[backKey(venue),'raw-matter','bartender','felt-'+venue,'vista-'+venue,...keysOf(cards)]
   if(!this.real)list.push(stageKey(venue,v,combat))
   await preload(list)
   if(this.loading!==ticket)return false
   if(this.v!==v||quality!==this.quality){this.resize(v,quality);this.quality=quality}
   this.venue=venue
   this.backImage=peek(backKey(venue))
   if(!this.real)this.plate=peek(stageKey(venue,v,combat))
   const stamp=[venue,combat,v.w,v.h].join(':')
   if(this.key!==stamp){
     this.key=stamp
     this.combat=combat
     this.proj=projection(v,combat)
     this.layout=layout(v,combat)
     if(this.real){
       this.mint??=new Mint(1.75)
       this.mint.back(this.backImage)
       this.mint.ceiling.select(venue)
       this.stage?.dispose()
       this.stage=makeStage(this.scene,venue,v,combat)
     }else this.stage=standIn(this.layout,combat)
   }
   this.host.hidden=false
   return true
 }
 begin(t,camera={}){
   const {v,proj}=this
   this.cameraState=camera
   const {d,cx,cy}=proj
   const target=proj.surface(cx+(camera.x||0),cy+(camera.y||0),camera.z||0)
   const angle=proj.angle+(camera.pitch||0),cam=this.camera
   const yaw=camera.orbit||0
   const r=d*Math.sin(angle)
   cam.position.set(target.x+r*Math.sin(yaw),target.y-r*Math.cos(yaw),target.z+d*Math.cos(angle))
   cam.lookAt(target.x,target.y,target.z)
   cam.aspect=v.w/v.h
   cam.zoom=camera.zoom||1
   cam.rotateZ(camera.roll||0)
   cam.updateProjectionMatrix()
   cam.updateMatrixWorld()
   if(!this.real)return
   this.flash.intensity=0
   this.stage.animate(t)
   this.mint.phase.value=t
   this.mint.ceiling.enabled=this.rays!==false
   this.mint.ceiling.update(t)
 }
 screen(x,y,z){
   const w=this.proj.surface(x,y,z||0)
   const pt=new T.Vector3(w.x,w.y,w.z).project(this.camera)
   return {x:(pt.x+1)*this.v.w*.5,y:(1-pt.y)*this.v.h*.5}
 }
 render(t,slots,l,camera={},flash,events=null,frameTime=t){
   if(!this.key||this.lost)return false
   this.begin(t,camera)
   if(!this.real){
     paintFast(this,t,slots,l)
     return
   }
   this.matter.show(events,frameTime,this.proj,this.mint)
   const found=new Set(),keep=new Set(),scattered=new Set()
   for(const slot of slots){
      if((slot.size??1)<=.01)continue
      const id=slot.renderKey||slot.c.uid
      const style=format(slot)
      if(slot.shatter>0&&style==='disc'){
        const pk=printKey(slot,l)
        let item=this.fractures.get(id)
        if(!item)this.fractures.set(id,item=new BrokenCard(slot.c.uid,this.scene))
        item.pose(slot,this.mint.art(pk,slot,l),this.proj,this.mint.reverse.map,this.matter.foot)
        keep.add(pk);scattered.add(id)
        continue
      }
      let piece=this.pieces.get(id)
      if(piece&&style!==piece.type){this.mint.release(piece);piece=null}
      if(!piece){
       piece=this.mint.newPiece(style,this.scene)
       this.pieces.set(id,piece)
      }
      found.add(id)
      this.mint.set(piece,slot,l,this.proj,t)
      keep.add(piece.key)
   }
   for(const [id,piece] of this.pieces)if(!found.has(id)){
     this.mint.release(piece);this.pieces.delete(id)
   }
   for(const [id,item] of this.fractures)if(!scattered.has(id)){
     item.dispose();this.fractures.delete(id)
   }
   this.matter.foot.commit()
   if(this.combat&&events&&frameTime===0)this.matter.prepare(this.camera,this.mint)
   this.mint.clear(keep)
   if(flash){
    const w=this.proj.surface(flash.x,flash.y,110)
    this.flash.color.set(flash.color||0xffb150)
    this.flash.position.set(w.x,w.y,170)
    this.flash.intensity=flash.value*480000
   }
   this.stage.glass.draw(this)
   this.renderer.render(this.scene,this.camera)
   return true
 }
 leave(){
   this.loading=null
   this.host.hidden=true
   this.stage?.dispose()
   this.stage=null;this.key=''
   if(this.mint){
     for(const [,item] of this.pieces)this.mint.release(item)
     this.pieces.clear()
     for(const item of this.fractures.values())item.dispose()
     this.fractures.clear()
     this.mint.clear()
     this.renderer?.renderLists.dispose()
   }
   this.prints?.clear()
 }
 dispose(){
   this.leave()
   this.matter?.dispose()
   this.mint?.dispose()
   this.renderer?.dispose()
 }
}
