import * as T from 'three'
import {workshop,group,TAU,sin,cos,PI,gilt,gold,brass,pale,jet,gleam,ruby,amber,lacquer,lit} from './models/atelier.js'
import {smooth} from './layout.js'

// A real lathed and chased cup, with a miniature clock under the tavern cat.
// Its little second hand completes one revolution, landing on midnight.
export function award(){
 const {root,put,wash,ball,disk,ring,box,wire,sweep,finish}=workshop()
 const cup=group(root,0,-12),mask=group(cup,0,29,35),hands=group(cup,0,-31,39)
 const blue=lacquer(0x152d4a),hair=lacquer(0x221c2d),clay=gilt(0xd17921),sun=lit(0xffcf72),orange=lit(0xfa5126)
 const crown=gilt(0xffc456),shade=gilt(0xb8590e),mark=lit(0xff831e)
 const fur=lacquer(0xe2611d),coal=lacquer(0x76200b),cream=lacquer(0xffefce),glass=lit(0x84f5a3),jade=lacquer(0x205346)
 const coach=lacquer(0x9c1d16),carriages=[]
 const turn=(m,...pairs)=>put(cup,new T.LatheGeometry(pairs.map(([r,y])=>new T.Vector2(r,y)),64),m)
 turn(hair,[0,-65],[34,-65],[38,-63],[38,-60],[35,-59],[33,-47],[27,-45],[0,-45])
 turn(gold,[37.8,-61],[39,-60],[39,-58],[34,-57],[32,-54],[33,-54])
 turn(crown,[33.4,-50],[34,-48],[33,-45],[25,-44],[21,-41],[12,-40],[11,-36],[10,-29],[10,-15],[7,-12],[6,4],[0,5])
 turn(brass,[9,-22],[13,-19],[15,-14],[18,-10],[25,-7],[30,-3],[37,5],[43,15],[48,30],[49,39],[49,44],[48,46],[45,48],[45,40],[43,30],[36,10],[0,-8])
 turn(crown,[11,-20],[19,-13],[21,-9],[29,-5],[36,3],[41,12],[46,24],[47,32],[47.6,37],[48,41],[50,42],[51,44],[50,46],[48,47],[45.8,46])
 turn(blue,[47,25],[48.5,29],[49,36],[48,40],[46,38])
 for(const [y,r,d,f] of [[-62,38,1.5,brass],[-56,35,1,gold],[-51,34,.6,brass],[-45,31,1.4,pale],[-17,16,2,gold],[-12,20,1.9,pale],[-7,26,1,brass],[24,47,1.7,brass],[26,47.6,.9,pale],[40,49,1.6,pale],[46,49.3,1.5,gold]]){
   ring(cup,f,0,y,0,r,d,PI/2,0,0,TAU,64)
 }
 for(let i=0;i<40;i++){
   const a=i*TAU/40
   box(cup,i%4===0?pale:gold,49*sin(a),33,49*cos(a),i%4===0?5:2.5,i%4===0?5:2.5,2,.5,0,a,PI*.25)
   if(i%2===0){
    box(cup,brass,34.5*sin(a),-53,34.5*cos(a),1.3,3,1,0,0,a,0)
    const pt=[[0,34,1.3],[8,40,1.5],[16,44,1.2],[23,46.6,.2]].map(([y,r,w])=>[r*sin(a),y,r*cos(a),w,w])
    sweep(cup,gold,pt,8,4)
   }
 }
 // A dark clock dial is mounted outside the fluted stem.
 disk(hands,shade,0,0,-4,22,4,23,64)
 ring(hands,pale,0,0,0,20,2,0,0,0,TAU,60)
 disk(hands,blue,0,0,-1,18.8,3,18,64)
 ring(hands,gold,0,0,1.4,15.6,.5,0,0,0,TAU,60)
 for(let i=0;i<12;i++){
  const a=TAU*i/12
  box(hands,i%3?gold:pale,13.3*sin(a),13.3*cos(a),1.4,i%3?.8:2,i%3?1.8:3,1,0,0,0,-a)
 }
 box(hands,pale,0,4.4,2.8,2.05,8.9,1.8,.85)
 const sweepHand=group(hands,0,0,3.7)
 box(sweepHand,orange,0,5,0,1.12,14,1,.5)
 ball(hands,gleam,0,0,4,1.7)
 const stars=[]
 for(const s of [-1,1]){
   // Each handle sweeps up into a branch of golden laurel.
   const side=group(cup);side.scale.x=s
   const stem=[[25,-14,0,4],[46,-3,0,5],[62,15,1,4],[74,30,3,3.7],[77,43,3,5.1],[72,50,3,5.3],[62,49,2,4.5],[59,43,2,3.8],[62,40,2,1]]
   sweep(side,crown,stem,15,5)
   sweep(side,brass,stem.map(([x,y,z,d])=>[x*.983,y,z+3,d*.23]),10,4)
   wire(side,gold,[[43,30,0],[52,39,0],[57,42,0],[61,43,0]],3,10,4)
   ball(side,amber,64,42,4,3.5)
   for(let i=0;i<7;i++){
     const x=29+6.65*i,y=-14+i*4.6+i*i*.41
     sweep(side,i%3===1?clay:gold,[[x-7,y-3,1,.2],[x+3,y-3.2,1,3,1.5],[x+13,y-3,1,3.1,1.9],[x+21-i*.45,y+1+i*.42,1,.02]],9,4)
     wire(side,pale,[[x-3,y-3,2],[x+10,y-3,2.8],[x+16,y,2,.01]],.61)
   }
   wire(side,gold,[[26,-43,0],[55,-29,-1],[78,-8,-3],[91,17,-4],[90,41,-6]],1.25)
   for(let i=0;i<4;i++){
     ball(side,amber,87-9*i,-5-10*i+i*i*.61,1,1.3)
   }
   // The emblem is a separate chased medallion, inlaid with black enamel.
   wire(side,pale,[[6,-10,24],[20,-13,23],[34,0,27],[40,15,25]],1.95)
   const star=group(cup,s*90,48,0);stars.push(star)
   put(star,new T.OctahedronGeometry(1).scale(6,10,5),gold)
   wash(star,0,0,1,20,20,0,0xffbc4e,.43)
 }
 // The two rear hoops and the cat form the silhouette of the tavern key.
 ring(cup,brass,0,34,-30,58,1.6)
 ring(cup,pale,0,34,-28,54,.9)
 for(let i=0;i<40;i++){
   const a=i*TAU/40
   box(cup,i%5?gold:pale,56*sin(a),34+56*cos(a),-28,1.4,i%5?4:8,1.45,0,0,0,-a)
 }
 const star=group(cup,0,91,-20)
 put(star,new T.OctahedronGeometry(1).scale(8,13,5),pale)
 wash(star,0,0,1,26,26,0,0xffcc66,.55)
 ring(mask,gold,0,0,12,26,3,0,0,0,TAU,68)
 disk(mask,hair,0,0,14,24.5,3,24,64)
 ball(mask,fur,0,0,18,23.5,21,9,0,0,0,36)
 ball(mask,cream,0,-11,21.9,11.4,8.55,2.9,0,0,0,24)
 for(let i=-1;i<=1;i++){
   const x=i*6,d=Math.abs(i)
   sweep(mask,coal,[[x*1.4,20-d,18,1],[x*1.2,16,23-d,2.6],[x,11,25-d*.5,1.9],[x*.7,6+2*d,26.8,.1]],9)
 }
 for(const s of [-1,1]){
   const side=group(mask);side.scale.x=s
   sweep(side,fur,[[7,11,17,10,9],[14,21,17,8,6],[21,28,17,4,3],[23,32,17,.8,.8]],14)
   wire(side,pale,[[0,20,20],[9,21,20],[22,32,18],[23,29,18],[23,9,19],[25,4,14]],1.45,11)
   sweep(side,ruby,[[12,18,22,3.4,1],[18,23,22,3,1],[21,28,20,.2,.2]],12)
   ball(side,cream,5,-8.5,25.7,6.8,5,2.1,0,.05,.1,24)
   for(let j=0;j<3;j++){
     const h=7-j*6.5
     sweep(side,coal,[[21,h,20,1.5],[20,h-1,22,1.3],[17,h-1.2,24,.93],[15,h-.7,24.95,.05]],8)
     wire(side,cream,[[11,-7-j*1.5,25,.38],[19,-5-j*4,25,.42],[25,-4-j*5,23,.39],[33,-3-j*7,20,.02]],.49)
   }
   ball(side,jet,10,1,26,6.23,5.87,1.51,-.09,.1,.21,24)
   ball(side,jade,10,1,27.24,5.55,5.19,1.4,0,.1,.24,23)
   ball(side,glass,10,.56,27.6,5.3,4.54,1.48,0,.1,.19,24)
   ball(side,jet,9.51,1.48,28.61,3.38,4.18,1.33,0,.12,.1,24)
   ball(side,gleam,8.01,3.75,29.84,1.13)
   ball(side,gleam,11.69,.1,29.5,.5)
   wire(side,coal,[[0,-6.1,27.66],[2,-8.9,27.94],[4,-9.53,27.86],[7,-8.3,27.87,.1]],.52)
   sweep(side,ruby,[[0,-18.1,20.82,1.1],[6,-17.6,21,3],[11,-16,21.5,4.6],[12,-18,20,3.55],[6,-20.4,20,2],[0,-19,19,1]],9)
 }
 ball(mask,ruby,0,-5.2,27.81,2.35,1.42,1)
 ball(mask,gold,0,-18.8,22.1,3.09)
 // A miniature brass train counts down the final hours on the outer ring.
 ring(cup,crown,0,34,-30,65,.81)
 for(let j=0;j<28;j++){
   const a=j*TAU/28
   box(cup,brass,61.5*sin(a),34+61.5*cos(a),-30,2,7,.85,0,0,0,-a)
 }
 for(let i=0;i<5;i++){
   const hinge=group(cup,0,34,-24)
   carriages.push(hinge)
   box(hinge,coach,0,63,0,14.5,6.9,5,1.05)
   box(hinge,gilt(0xe5b975),0,66.5,0,15,.91,5.5,.34)
   for(const dx of [-4,0,4])box(hinge,sun,dx,63.76,2.4,2.92,2.4,1,.35)
   for(const x of [-4.8,4.8])disk(hinge,jet,x,59,1,1.81,2,1.75,14)
   if(!i){ball(hinge,gleam,7.06,62,.3,1.5);wash(hinge,9.9,62,2,16,11,0,0xffb875,.65)}
 }
 // Five points of light are set in the crown above the ears.
 const head=group(mask,0,24,16,0,0,.12)
 for(const i of [-2,-1,0,1,2]){
   const x=i*8,y=9+Math.abs(i%2)*-2+(i===0?5:0)
   sweep(head,i%2===0?crown:brass,[[i*5,-5,1,5.2,3],[i*5,1,1,4.35,3],[x,y,1,1.03,1]],10,3)
   ball(head,pale,x,y,1,2.05)
 }
 box(head,clay,0,-4,3,29,4.8,4,1.8)
 put(head,new T.OctahedronGeometry(1).scale(4,5.3,3),mark,0,-3,6)
 wash(mask,0,31,29,27,20,0,0xffad25,.18)
 return finish((t,b)=>{
   const pop=1-smooth(t,0,.98)
   root.rotation.y=pop*-5.2+.25*sin(t*1.57-1)
   root.rotation.x=.087+.044*sin(t*2.03)+pop*.31
   root.rotation.z=.035*sin(t*2.15)*pop
   root.position.y=1.8*sin(t*1.82)+7*Math.exp(-((t-.6)**2)/.024)-46*pop
   root.scale.setScalar(1-.65*pop)
   sweepHand.rotation.z=-TAU*smooth(t,.12,1.22)
   for(let i=0;i<carriages.length;i++)carriages[i].rotation.z=i*.25+2.5-TAU*smooth(t,.13,2.56)-2.68-.52*t
   star.rotation.y=t*1.63
   for(const o of stars)o.rotation.y=t*1.9
 })
}
export class AwardShow{
 constructor(){
   const canvas=document.createElement('canvas')
   const context=canvas.getContext('webgl2',{antialias:true,alpha:true,preserveDrawingBuffer:true})
   if(!context)return
   const renderer=this.renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true,preserveDrawingBuffer:true})
   renderer.setSize(990,810,false);renderer.setClearColor(0,0)
   this.camera=new T.PerspectiveCamera(24,990/810,3,1800)
   this.camera.position.set(0,5,459)
   this.scene=new T.Scene()
   this.cup=award();this.scene.add(this.cup.root)
   this.canvas=canvas
   canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();canvas.remove()})
 }
 show(target,start){
   if(!this.canvas)return
   target.append(this.canvas)
   this.start=start;this.last=-1
 }
 paint(dt){
   if(!this.canvas||!this.canvas.isConnected||this.renderer.getContext().isContextLost())return
   if(dt>10&&this.last>10)return
   if(dt-this.last>=0&&dt-this.last<.026)return
   this.last=dt
   this.cup.update(dt,.96*Math.exp(-((dt-1.23)**2)/.041))
   this.renderer.render(this.scene,this.camera)
 }
}

