// Three sculpted dies shared across a full table. Each is a single batch
// relative to the extrusion so the details catch light as the card turns.
import {workshop,gold,gilt,lit,matte,lacquer,ivory,ink,TAU} from './models/atelier.js'
import {def} from '../logic/common.js'
const steel=gilt(0x99c9e0),silver=gilt(0xbfdfea),seal=lit(0x5cb4ff,.6)
const ivoryLamp=lit(0xffdbff,.89),purple=lit(0xd08ffa,.61),voidMat=matte(0x0a0315)
function armor(){
 const {box,ball,root,wire,finish}=workshop()
 for(const side of [-1,1]){
   // A tapered rail following the silversmith's curve, plus three rivets.
   const w=(mat,points,r)=>wire(root,mat,points.map(([x,y,z,s])=>[side*x,y,z,s]),r,6,4)
   w(steel,[[114,158,-5,4],[140,124,-5,10],[150,83,-4,11],[151,32,-4,7],[151,-122,-6,6],[138,-166,-4,3]])
   w(silver,[[117,149,6,2],[137,123,7,5],[143,92,6,5],[149,20,4,2],[150,-100,4,1]])
   w(ink,[[148,117,3,3],[154,82,4,4],[155,20,4,3],[155,-70,4,1]])
   for(let j=0;j<3;j++){
     const x=side*(j?151:144),y=105-j*68
     ball(root,ink,x,y,6,8.7,9,4,0,0,0,8);ball(root,silver,x,y,8,6,6,4,0,0,0,8)
   }
   box(root,ink,139*side,127,0,27,26,13,1.5,0,0,.76)
   box(root,steel,139*side,127,6,23,22,6,1,0,0,.76)
   box(root,seal,139*side,127,10,13,13,5,0,0,0,.76)
 }
 return finish(()=>{})
}
function breath(){
 const {root,ball,box,disk,ring,finish}=workshop()
 disk(root,ink,0,0,0,30,6,28,30)
 ring(root,gold,0,0,5,27,3,0,0,0,TAU,29,6)
 ring(root,purple,0,0,6,23,2,0,0,0,TAU,26,5)
 ball(root,ivory,0,3,9,18.2,17.7,10,0,0,0,16)
 ball(root,ivory,0,-6,11,14,9,8,0,0,0,12)
 for(const j of [-1,1]){
   ball(root,voidMat,j*8,2,17,6.6,7.5,4,0,0,-.3*j,11)
   ball(root,ivoryLamp,j*8,2,21,1.8,2.3,1,0,0,0,8)
   ball(root,voidMat,j*1.9,-6,18,2.3,3.7,1,0,0,j*.32,8)
 }
 for(let i=-1;i<=1;i++)box(root,ivory,i*6,-12,10,5,10,6,1)
 return finish(()=>{})
}
function wing(){
 const {root,ring,wire,ball,finish}=workshop()
 const violet=lacquer(0x642bac)
 ring(root,ink,0,0,0,38,7,0,0,0,TAU,36,6)
 ring(root,purple,0,0,3,38,4.4,0,0,0,TAU,38,5)
 for(const j of [-1,1]){
    ball(root,ivoryLamp,j*39,2,4,7,8,4,0,0,0,8)
    for(let i=0;i<4;i++){
      const pts=[[33,0,0,3],[49,-2-i*6,5,10],[69,8-i*9,7,8],[91-i*6,27-i*14,8,1]]
      const mirrored=pts.map(([x,y,z,r])=>[x*j,y,z,r])
      wire(root,violet,mirrored,3,6,3)
      wire(root,i%2?purple:ivoryLamp,mirrored.map(([x,y,z,r])=>[x,y+1,z+5,Math.max(1,r*.72)]),2,6,3)
    }
 }
 return finish(()=>{})
}
export class Charms{
 constructor(){this.sets={}}
 decorate(piece,slot,time){
  if(piece.type!=='disc')return
  const {c}=slot,k=c.k||'',t=time+c.uid*.032
  const set=(key,on,make)=>{
    const saved=piece[key]
    if(saved){saved.visible=on;return on?saved:null}
    if(!on)return
    const ornament=(this.sets[key]??=make()).root.clone()
    piece[key]=ornament;piece.root.add(ornament)
    return ornament
  }
  set('rails',k.includes('T'),armor)
  const mask=set('mask',!!def(c)?.rules?.some(r=>r.when==='death'),breath)
  if(mask){
    mask.position.set(106,148,11+3*Math.cos(t*2.8))
    mask.rotation.set(.068+.072*Math.cos(t*3.3),.19*Math.sin(t*2.7),-.15+.14*Math.sin(t*2))
    mask.scale.setScalar(.945)
  }
  const crown=set('angel',k.includes('R'),wing)
  if(crown){
    crown.position.set(0,206+3.6*Math.sin(t*3.3),6)
    crown.scale.set(1,.35+.035*Math.sin(t*3.5),.75)
    crown.rotation.set(.16,.103*Math.sin(t*3.9),.042*Math.cos(t*3.2))
  }
 }
 dispose(){for(const q of Object.values(this.sets))q.dispose();this.sets={}}
}
