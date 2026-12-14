import {drawings} from './abyss.js'
import {drawCat2D,catReflection} from './cat.js'
import {drawKinu2D} from './kinu.js'
import {peek} from '../assets.js'
import {face,path,shape,cardH,CW,printKey} from '../scene/prints.js'
import {house,clamp} from './actors.js'
import {dial,reading} from './clock.js'
import {sweep2D} from './foil.js'
const {cos,sin,PI}=Math
function mechanical(c,t,look,signal){
 const {r,x,y}=dial
 c.save()
 c.translate(x+look.hx*3,y+look.hy*2)
 const circle=(rad,color,width,a=-PI/2,b=1.5*PI)=>{
    c.beginPath();c.arc(0,0,rad,a,b)
    c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 c.shadowBlur=45;c.shadowColor='#fc2215'
 circle(r-3,'#911503',27)
 c.shadowBlur=11;c.shadowColor='#ff330a'
 circle(r-13,'#fe582e',3.5)
 c.shadowBlur=0
 circle(r+14,'#101114',13)
 circle(r+20,'#7a5c51',1.8)
 circle(r-4,'#2b0909',12)
 circle(r+4,'#ff3721',2.5)
 circle(r-33,'#0c0f12',22)
 circle(r-44,'#86644a',2)
 for(let i=0;i<60;i++){
    const a=i%5===0
    if(i%15===0){
       c.fillStyle='#201d1f';c.fillRect(-14,-r-31,28,61)
       c.fillStyle='#ff4717';c.fillRect(-6,-r-19,12,47)
       c.fillStyle='#ff9466';c.fillRect(-3,-r-12,6,33)
    }
    c.fillStyle=a?'#ffd8a5':'#725039'
    c.fillRect(a?-3:-1,-r+23,a?6:2,a?24:11)
    c.rotate(PI/30)
 }
 c.save();c.rotate(.048*t)
 circle(r-55,'#170d0e',19);circle(r-64,'#cd4b22',4)
 for(let i=0;i<120;i++){
   c.fillStyle='#77757b';c.fillRect(-5,-r+46,11,16)
   c.fillStyle='#302a2b';c.fillRect(-5,-r+48,10,10)
   c.fillStyle='#dee3e1';c.fillRect(-3,-r+46,8,2)
   c.fillStyle='#ea230b';c.fillRect(-5,-r+58,9,1)
   c.rotate(PI/60)
 }
 c.restore()
 c.rotate((Math.floor(t*1.21)-7)*PI/30+signal*.07)
 c.fillStyle='#ad170d';c.fillRect(-6,-r+66,12,r+32)
 c.fillStyle='#ff7244';c.fillRect(-1,-r+66,2,r+32)
 c.restore()
}
let steel
function scratchplate(){
 const p=document.createElement('canvas')
 p.width=1278;p.height=234
 const c=p.getContext('2d')
 let salt=57
 const random=()=>((salt=Math.imul(1664525,salt)+1013904223|0)>>>0)/4294967296
 for(let y=0;y<p.height;y++){
    c.fillStyle='rgba(240,233,226,'+random()*.03+')';c.fillRect(0,y,p.width,1)
    for(let i=0;i<10;i++){
       c.fillStyle=i%2?'rgba(235,204,206,'+random()*.05+')':'rgba(2,3,4,'+random()*.16+')'
       c.fillRect(random()*p.width,y,37+random()*259,1)
    }
 }
 return p
}
function counter(c){
 const g=c.createLinearGradient(0,640,0,906)
 g.addColorStop(0,'#232429');g.addColorStop(.1,'#0d0e11');g.addColorStop(1,'#191918')
 c.fillStyle=g;c.fillRect(-1500,651,5000,991)
 c.fillStyle='#0d0e10';c.fillRect(-1500,888,5000,400)
 for(const [x,r] of [[698,166],[1169,158],[1533,111]]){
   const p=c.createLinearGradient(x-r,0,x+r,0)
   p.addColorStop(0,'#ff2f0a00');p.addColorStop(.5,'#f7341557');p.addColorStop(1,'#ff220a00')
   c.fillStyle=p;c.fillRect(x-r,651,r*2,229)
 }
 c.save()
 c.beginPath();c.rect(-1450,651,4700,233);c.clip()
 for(let x=-1278;x<3200;x+=1278)c.drawImage(steel??=scratchplate(),x,651)
 for(const i of [-3,-2,-1,0,1,2,3,4]){
   const x=737+i*397
   c.strokeStyle='#ffdab41d';c.lineWidth=4
   c.beginPath();c.moveTo(x,651);c.lineTo(x+1.09*(x-800),885);c.stroke()
   c.lineWidth=2;c.strokeStyle='#090906';c.stroke()
 }
 c.fillStyle='#060709aa';c.fillRect(-1500,759,4000,2)
 const g2=c.createLinearGradient(1167,0,1590,0)
 g2.addColorStop(0,'#06040400');g2.addColorStop(.4,'#030304c7');g2.addColorStop(.83,'#010102fa');g2.addColorStop(1,'#06040455')
 c.fillStyle=g2;c.fillRect(1167,651,430,90)
 c.restore()
 c.fillStyle='#040406';c.fillRect(-1555,884,5104,4)
 c.fillStyle='#a71d0b';c.fillRect(-1555,895,5104,2)
}
function clock(c,t,look){
 c.save();c.translate(dial.x,702)
 c.fillStyle='#101114';c.fillRect(-120,-26,240,52)
 c.lineWidth=3;c.strokeStyle='#595047';c.strokeRect(-119,-25,238,48)
 c.fillStyle='#ff290f'
 for(const s of [1,-1]){
    c.fillRect(s*88-16,0,32,2)
    if(cos(2*PI*t)<.48)c.fillRect(-2,6*s,4,4)
 }
 c.font='400 33px Anton,Impact';c.textBaseline='middle';c.textAlign='center'
 let index=0
 for(const x of [-49,-19,19,49]){
    const {digit,angle}=reading(look,index++)
    c.fillStyle='#242529';c.fillRect(x-12,-18,24,36)
    c.save();c.scale(1,cos(angle));c.fillStyle='#e8e0dc';c.fillText(''+digit,x,1);c.restore()
    c.fillStyle='#0a0b0c';c.fillRect(x-12,0,24,1.5)
 }
 c.restore()
}
function show(c,img,s,t,gloss=true){
 c.save()
 c.translate(s.x,s.y);c.rotate(-s.rot)
 c.scale(s.w/CW,s.h/cardH)
 const factor=Math.max(.005,Math.abs(cos(s.flip)))
 c.translate(-150*factor,-.5*cardH)
 const thickness=Math.abs(sin(s.flip))*12
 if(thickness>.2){
    c.fillStyle='#6a6b6b';c.fillRect(-thickness/2,5,factor*296+thickness,cardH-10)
 }
 c.scale(factor,cos(s.tilt))
 c.save()
 c.shadowBlur=19;c.shadowColor='#000c';c.shadowOffsetY=10
 path(c,shape('card'));c.fillStyle='#251e1b';c.fill()
 c.restore()
 path(c,shape('card'));c.clip()
 c.drawImage(img,0,0,CW,cardH)
 if(gloss){
    const offset=197+282*cos(s.flip*2.5+sin(t*.69)*1.5+s.i)
    const g=c.createLinearGradient(offset-172,300,offset+67,252)
    g.addColorStop(0,'#fff0');g.addColorStop(.5,'#e9f6ff2a');g.addColorStop(.63,'#ffe8d70c');g.addColorStop(1,'#fff0')
    c.fillStyle=g;c.fillRect(0,0,CW,cardH)
    if(s.gloss>.005)sweep2D(c,s)
 }
 c.restore()
}
export class Matinee{
 constructor(canvas){
  this.canvas=canvas;this.c=canvas.getContext('2d')
  this.mem=new Map()
 }
 fit(v,r){
   const px=this.px=clamp(v.s*devicePixelRatio,.45,2)
   this.canvas.width=v.w*px;this.canvas.height=v.h*px;this.r=r;this.v=v
 }
 keep(){if(this.mem.size>=18)this.mem.clear()}
 draw(s,l){
    const k=printKey(s,l)
    if(!this.mem.has(k))this.mem.set(k,face(s,l,1.8))
    return cos(s.flip)<0?peek(s.back):this.mem.get(k)
 }
 paint(slots,t,l,pose,look,signal,flaps,rays){
    const {px,c,v,r}=this
    c.setTransform(px,0,0,px,0,0)
    c.clearRect(0,0,v.w,v.h)
    c.translate(r.x,r.y);c.scale(r.s,r.s)
    mechanical(c,t,look,signal)
    drawKinu2D(c,house.host,pose.host);counter(c)
    const sorted=slots.slice().sort((a,b)=>a.z-b.z)
    if(rays){
       c.save();c.beginPath();c.rect(0,666,2000,219);c.clip()
       c.scale(1,-1);c.translate(0,-1384);c.globalAlpha=.17
       for(const s of sorted)show(c,this.draw(s,l),s,t,false)
       c.restore()
       c.save();c.beginPath();c.rect(1147,713,582,171);c.clip()
       // Foreshortened reflection beneath the paws. A broken edge follows the grain.
       const img=catReflection()
       for(let y=0;y<172;y+=3){
          c.globalAlpha=.26*(1-y/197)
          const sy=1024-(y+3)*5.45
          c.drawImage(img,0,sy,1536,16,1220+sin(y*2.43)*3,718+y,374,3.5)
       }
       c.restore()
    }
    for(const s of sorted)if(s.z<515)show(c,this.draw(s,l),s,t,rays)
    clock(c,t,look)
    drawCat2D(c,pose.cat,slots)
    this.arms=drawings
    for(const s of sorted)if(s.z>=515)show(c,this.draw(s,l),s,t,rays)
 }
}

