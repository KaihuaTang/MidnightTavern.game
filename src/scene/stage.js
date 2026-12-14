import * as T from 'three'
import {peek} from '../assets.js'
import {lightPrint} from './mint.js'
import {layout,projection} from './layout.js'
import {sites} from './stops/sites.js'
import {build as roof} from './stops/roof.js'
import {build as ocean} from './stops/ocean.js'
import {build as fair} from './stops/fair.js'
import {build as shaft} from './stops/shaft.js'
import {build as court} from './stops/court.js'
import {build as throne} from './stops/throne.js'
import {DeckLight} from './cutglass.js'

const stations=[roof,ocean,fair,shaft,court,throne]

function scatter(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128
 const c=canvas.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64)
 for(const [a,o] of [[0,1],[.22,.69],[.47,.23],[.71,.065],[1,0]])g.addColorStop(a,`rgba(255,255,255,${o})`)
 c.fillStyle=g;c.fillRect(0,0,128,128)
 return lightPrint(canvas)
}

function discard(group,extra){
 const all=new Set(extra)
 group.traverse(o=>{
    if(o.isInstancedMesh)all.add(o)
    if(o.isLight&&o.dispose)all.add(o)
    if(o.geometry)all.add(o.geometry)
    for(const m of o.material?[o.material].flat():[]){
       if(all.has(m))continue
       all.add(m)
       for(const entry of Object.values(m))if(entry?.isTexture&&!entry.isRenderTargetTexture)all.add(entry)
       if(m.uniforms)for(const u of Object.values(m.uniforms))if(u?.value?.isTexture&&!u.value.isRenderTargetTexture)all.add(u.value)
    }
 })
 for(const item of all)item.dispose?.()
 group.removeFromParent()
}
export function makeStage(scene,venue,v,combat){
 const root=new T.Group()
 root.name='stop-'+venue
 const p=projection(v,combat),l=layout(v,combat),{k,cx,cy,narrow}=l
 const [major,minor]=sites(l),band=narrow?Math.min(157,Math.max(50,(v.h-1000)*.12)):Math.min((v.h-900)*.17,40)
 let r=683*(venue+1),a=-Infinity,b=-Infinity,arrival=combat?0:-Infinity
 function rnd(){
  r=(Math.imul(r,1664525)+1013904223)>>>0
  return r/4294967296
 }
 const maps=new Map()
 function tex(i){
   if(maps.has(i))return maps.get(i)
   const img=document.createElement('canvas'),atlas=peek('raw-matter'),n=atlas.width/2
   img.width=img.height=612
   img.getContext('2d').drawImage(atlas,i%2*n+6,Math.floor(i/2)*n+6,n-12,n-12,0,0,612,612)
   const t=lightPrint(img)
   t.wrapS=t.wrapT=T.MirroredRepeatWrapping
   maps.set(i,t);return t
 }
 const dot=scatter()
 function glow(parent,x,y,z,w,h,color,opacity=.5,add=true){
   const m=new T.MeshBasicMaterial({color,map:dot,transparent:true,opacity,blending:add?T.AdditiveBlending:T.NormalBlending,depthWrite:false})
   const mesh=new T.Mesh(new T.PlaneGeometry(1,1),m);mesh.position.set(x,y,z);mesh.scale.set(w,h,1);parent.add(mesh)
   return mesh
 }
 function design(x,y,z=0){
   const q=p.surface(cx+x*(narrow?v.w/900:k),cy+y*k)
   return new T.Vector3(q.x,q.y,z*k)
 }
 function peg(slot,z=0,dy=0){
    const q=p.surface(slot.x,slot.y+dy,z),o=new T.Group()
    o.position.set(q.x,q.y,z)
    o.scale.setScalar(slot.r*q.r/100)
    root.add(o)
    return o
 }
 const glass=new DeckLight(venue,l,p,lightPrint(peek('felt-'+venue)),lightPrint(peek('vista-'+venue)))
 const deck=glass.material
 function contour(arr,poly){
    for(let i=0;i<arr.length;i++){
      const [u,v]=arr[i],q=design(u,v)
      if(i)poly.lineTo(q.x,q.y)
      else poly.moveTo(q.x,q.y)
    }
    poly.closePath()
    return poly
 }
 function slab(outline,mat=deck,z=0,depth=0,bevel=0,holes=[]){
   const q=contour(outline,new T.Shape())
   for(const hole of holes)q.holes.push(contour(hole,new T.Path()))
   const g=depth>0?new T.ExtrudeGeometry(q,{depth:depth*k,bevelEnabled:bevel>0,bevelSegments:2,bevelSize:bevel*k,bevelThickness:bevel*k,steps:1}):new T.ShapeGeometry(q)
   g.translate(0,0,(z-depth)*k)
   const mesh=new T.Mesh(g,mat)
   root.add(mesh);return mesh
 }
 const relay=(...args)=>glass.relay(...args)
 const stop=stations[venue]({root,venue,v,l,combat,p,k,band,major,minor,texture:tex,tex,peg,glow,design,rnd,deck,slab,relay})
 scene.add(root)
 let cue='',start=-Infinity
 return {root,glass,click:major,touch(t){a=t},props:{click:minor,touch(t){b=t}},
    cue(name,t){cue=name;start=t},
    animate(t){
      if(!isFinite(arrival))arrival=t
      const event=t>=start&&t-start<4?{name:cue,age:t-start}:t-arrival<3?{name:'arrival',age:Math.max(0,t-arrival)}:{name:'',age:Infinity}
      stop?.animate?.(t,t>=a?t-a:Infinity,t>=b?t-b:Infinity,event)
      glass.step(t)
    },dispose(){
      stop?.dispose?.()
      discard(root,[...maps.values(),dot])
      glass.dispose()
    }}
}

