import {rand} from '../logic/common.js'
export class Weather{
 constructor(node){
  this.node=node
  this.ctx=node.getContext('2d')
  const r={rng:314159}
  this.seeds=Array.from({length:215},()=>[rand(r),rand(r),rand(r),rand(r)])
 }
 resize(v){
  this.v=v
  this.node.width=Math.round(v.w);this.node.height=Math.round(v.h)
 }
 draw(t,place,venue,quiet){
   if(quiet)t=3.71
   const ctx=this.ctx,{w,h,narrow}=this.v
   ctx.clearRect(0,0,w,h)
   if(place==='home')return station(ctx,t,this.seeds,w,h,narrow)
   if(venue===0){
    ctx.lineCap='round'
    for(const [u,v,k,d] of this.seeds){
      const y=((v+t*(.24+k*.65))%1)*(h+90)-30
      const x=(w*u-.105*y+w)%w,dist=7+48*d
      ctx.strokeStyle='rgba(183,223,255,'+(.11*k*(1.03-d*.65))+')'
      ctx.lineWidth=1.7*d+.45
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dist*.105,y-dist);ctx.stroke()
    }
   }
   if(venue>0)afterDark(ctx,t,this.seeds,w,h,venue)
 }
}
const tau=Math.PI*2
const mod=x=>x-Math.floor(x)
function halo(c,x,y,r,color,k){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,'#0b020500')
 c.globalAlpha=k;c.fillStyle=g
 c.fillRect(x-r,y-r,2*r,2*r)
}
function afterDark(c,t,seeds,w,h,venue){
 c.save()
 c.globalCompositeOperation='lighter'
 if(venue===3){
    const y=mod(t*.074+.31)*h
    for(const [u,v,k] of seeds){
     const y=(v+.56*t)%1*h,x=u*w-.1*y
     c.lineWidth=.7;c.strokeStyle='rgba(193,211,230,'+.156*k+')'
     c.beginPath();c.moveTo(x,y);c.lineTo(x-4*k,y+38*k);c.stroke()
    }
    const g=c.createLinearGradient(0,y-141,0,y)
    g.addColorStop(0,'#db000000');g.addColorStop(.96,'#af161011');g.addColorStop(1,'#f3281634')
    c.fillStyle=g;c.fillRect(0,y-141,w,141)
    c.restore();return
 }
 const N=venue===1?96:venue===2?68:133
 for(let i=0;i<N;i++){
    const [u,v,k,d]=seeds[i]
    const p=tau*u+t*(.3+d*.57)
    const float=venue===2?1:-1
    const x=mod(u+.031*Math.cos(1.6*p)+t*(venue===2?-.016:.003))*w
    const y=mod(v+float*t*(.029+.072*k))*h
    const fade=Math.min(1,Math.min(y,h-y)*.02)
    if(venue===1){
      const r=.88+6.3*d*d
      c.strokeStyle='#7ff6ff';c.globalAlpha=(.21+.32*k)*fade;c.lineWidth=.7
      c.beginPath();c.arc(x,y,r,0,tau);c.stroke()
      c.lineWidth=r*.27;c.strokeStyle='#e4fcff'
      c.beginPath();c.arc(x,y,r*.68,3.57,4.73);c.stroke()
      if(i%7===0)halo(c,x,y,18*d+2,'#aae9ff',.28*fade)
    }else if(venue===2){
      const r=1.31+5.1*d
      c.save();c.translate(x,y);c.rotate(p*2.1);c.scale(r,r*(.22+.5*Math.abs(Math.sin(p*3))))
      c.globalAlpha=fade*(.54+.19*k);c.fillStyle=i%3===0?'#ffc17a':'#ff82a9'
      c.beginPath();c.moveTo(-1,0);c.bezierCurveTo(-.48,-.92,.95,-.85,1.21,-.21)
      c.lineTo(.93,0);c.lineTo(1.18,.17);c.bezierCurveTo(.96,.92,-.48,.8,-1,0);c.fill();c.restore()
    }else{
      const green=venue===4
      const r=(.71+1.62*d)*(green?1:1.24)
      const alpha=fade*(.32+.67*(.5+.5*Math.cos(k*11.+2.27*p))**2)
      halo(c,x,y,3.7*r,green?'#91fe76':'#ff7121',alpha*.62)
      c.globalAlpha=alpha;c.fillStyle=green?'#c6ff93':'#ffce63'
      c.beginPath();c.ellipse(x,y,r*.74,r*(green?.72:1.65),green?p:.57+Math.cos(p*2),0,tau);c.fill()
    }
 }
 c.restore()
}


function station(c,t,seeds,w,h,narrow){
 c.save()
 const x0=narrow?0:w*.442
 c.lineCap='round'
 const scale=Math.max(w/1600,h/900)
 for(let i=0;i<seeds.length;i++){
    const [u,v,k,d]=seeds[i]
    if(i<134){
       const y=mod(v+t*(.65+k*.58))*(h+180)-90
       const x=x0+u*(w-x0)-.108*y
       if(x<x0||y>h*.774)continue
       c.globalAlpha=.071*k+.013;c.strokeStyle='#d9e4ff'
       c.lineWidth=(.29+.93*d)*scale
       c.beginPath();c.moveTo(x,y);c.lineTo(x+5.2*d,y-47*d);c.stroke()
       continue
    }
    const ang=.61*t+11.6*k
    const x=mod(.8*u+.29+.009*t+.04*Math.cos(ang+u))*w
    const y=(.911-mod(v+t*(.045+.065*k)+.016*Math.sin(ang))*.986)*h
    const opacity=.082+.41*(.5+.5*Math.sin(d*29.+2.2*t))**2
    const r=scale*(.72+k*2.2)
    if(i%5===1)halo(c,x,y,r*5,'#ff3c0e',opacity*.47)
    c.save();c.translate(x,y);c.rotate(ang*(1+k));c.scale(r,r*.54)
    c.globalAlpha=opacity
    c.fillStyle=i%3===2?'#f4e9d8':'#ff5c37'
    c.beginPath();c.moveTo(-1,-1);c.lineTo(1,-.71);c.lineTo(.5,1);c.lineTo(-1,.73);c.fill()
    c.restore()
 }
 c.restore()
}
